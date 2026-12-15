import type { ActivityLogRecord } from '../data/mockLogs';
import { SNAPSHOT_LINE_ITEMS } from '../data/archivedSnapshotContent';

/**
 * Client-side PDF export for the Archived Message Snapshot.
 * Dependency-free: writes a minimal PDF 1.4 document with the standard Helvetica fonts.
 * Output is ASCII-only so byte offsets in the xref table equal character offsets.
 */

const PAGE_WIDTH = 612;
const PAGE_HEIGHT = 792;
const MARGIN_X = 54;
const MARGIN_TOP = 54;
const MARGIN_BOTTOM = 54;
const WRAP_CHARS = 95;

type SnapshotPdfLine = {
  text: string;
  bold?: boolean;
  size?: number;
  spaceBefore?: number;
};

function toPdfAscii(text: string): string {
  return text
    .replace(/[\u2014\u2013]/g, '-')
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/\u2022/g, '*')
    .replace(/\u00B7/g, '|')
    .replace(/\u00A9/g, '(c)')
    .replace(/[^\x20-\x7E]/g, '?');
}

function escapePdfText(text: string): string {
  return text.replace(/\\/g, '\\\\').replace(/\(/g, '\\(').replace(/\)/g, '\\)');
}

function wrapText(text: string, maxChars: number): string[] {
  const words = text.split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let current = '';
  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (candidate.length > maxChars && current) {
      lines.push(current);
      current = word;
    } else {
      current = candidate;
    }
  }
  if (current) lines.push(current);
  return lines.length > 0 ? lines : [''];
}

const sentFormatter = new Intl.DateTimeFormat('en-US', {
  month: 'short',
  day: 'numeric',
  year: 'numeric',
  hour: 'numeric',
  minute: '2-digit',
  second: '2-digit',
  hour12: true,
  timeZone: 'America/New_York',
  timeZoneName: 'short',
});

/** Mirrors the on-screen ArchivedEmailPreview copy. Keep in sync when the preview copy changes. */
function buildSnapshotLines(log: ActivityLogRecord): SnapshotPdfLine[] {
  const fullName = `${log.recipientFirstName} ${log.recipientLastName}`.trim();
  const sent = sentFormatter.format(new Date(log.sentAt));

  const lineItems: SnapshotPdfLine[] = SNAPSHOT_LINE_ITEMS.map((row) => ({
    text: `${row.partNumber}  ${row.productName}  Qty ${row.quantity}  Unit price ${row.unitPrice}  Tax ${row.tax}`,
  }));

  return [
    { text: 'TRIMBLE', bold: true, size: 16 },
    { text: 'Transforming the way the world works', size: 9 },
    { text: 'Archived Message Snapshot', bold: true, size: 12, spaceBefore: 14 },
    { text: 'Read-only system record', size: 9 },
    { text: `To: ${log.recipientEmail}`, spaceBefore: 6 },
    { text: `Subject: ${log.subject}` },
    { text: `Sent: ${sent}` },
    { text: `Order: #${log.displayOrderId}` },
    { text: `Hi ${fullName},`, bold: true, spaceBefore: 14 },
    {
      text: `Your order #${log.displayOrderId} has been placed on hold pending verification of your State Tax Exemption Certificate. No items will ship until our compliance team confirms your documentation.`,
    },
    { text: 'Order summary', bold: true, spaceBefore: 12 },
    ...lineItems,
    { text: 'Payment & billing', bold: true, spaceBefore: 12 },
    { text: 'Payment method: Corporate purchase card •••• 4242' },
    { text: 'Authorization status: Authorized — pending tax review' },
    { text: 'Billing account: Northstar Manufacturing LLC' },
    { text: 'Order total (excl. tax): $9,459.00' },
    {
      text: 'Original payment attempt recorded at checkout. Funds remain authorized until the hold is released or the order is cancelled.',
      spaceBefore: 8,
    },
    {
      text: 'Upload your certificate in the Trimble Account Center or reply to this message with your documentation attached. Our team typically completes review within 2 business days.',
      spaceBefore: 8,
    },
    { text: 'Trimble eCommerce', bold: true, spaceBefore: 16 },
    {
      text: 'This is an automated transactional message. Please do not reply directly to this email address.',
      size: 9,
    },
    { text: `© ${new Date().getFullYear()} Trimble Inc. All rights reserved.`, size: 9 },
  ];
}

/** Lays out wrapped text into page content streams, starting a new page when space runs out. */
function layoutPages(lines: SnapshotPdfLine[]): string[] {
  const pages: string[][] = [[]];
  let y = PAGE_HEIGHT - MARGIN_TOP;

  for (const line of lines) {
    const size = line.size ?? 10;
    const lineHeight = Math.round(size * 1.4);
    const font = line.bold ? 'F2' : 'F1';

    if (line.spaceBefore) y -= line.spaceBefore;

    for (const chunk of wrapText(toPdfAscii(line.text), WRAP_CHARS)) {
      if (y - lineHeight < MARGIN_BOTTOM) {
        pages.push([]);
        y = PAGE_HEIGHT - MARGIN_TOP;
      }
      y -= lineHeight;
      pages[pages.length - 1].push(
        `BT /${font} ${size} Tf 1 0 0 1 ${MARGIN_X} ${y} Tm (${escapePdfText(chunk)}) Tj ET`,
      );
    }
  }

  return pages.map((page) => page.join('\n'));
}

/** Returns the complete PDF document. Output is ASCII-only, so it is safe to encode as UTF-8 bytes. */
export function buildArchivedSnapshotPdf(log: ActivityLogRecord): string {
  const pages = layoutPages(buildSnapshotLines(log));

  // Object 1 = catalog, 2 = page tree, 3/4 = fonts; each page uses an (even, odd) pair of ids.
  const objects: string[] = [];
  const pageIds = pages.map((_, index) => 5 + index * 2);

  objects[1] = '<< /Type /Catalog /Pages 2 0 R >>';
  objects[2] = `<< /Type /Pages /Kids [${pageIds.map((id) => `${id} 0 R`).join(' ')}] /Count ${pages.length} >>`;
  objects[3] = '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>';
  objects[4] = '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>';

  pages.forEach((content, index) => {
    const pageId = pageIds[index];
    const contentId = pageId + 1;
    objects[pageId] =
      `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${PAGE_WIDTH} ${PAGE_HEIGHT}] ` +
      `/Resources << /Font << /F1 3 0 R /F2 4 0 R >> >> /Contents ${contentId} 0 R >>`;
    objects[contentId] = `<< /Length ${content.length} >>\nstream\n${content}\nendstream`;
  });

  const maxId = objects.length - 1;
  let pdf = '%PDF-1.4\n';
  const offsets: number[] = [];

  for (let id = 1; id <= maxId; id++) {
    offsets[id] = pdf.length;
    pdf += `${id} 0 obj\n${objects[id]}\nendobj\n`;
  }

  const xrefOffset = pdf.length;
  pdf += `xref\n0 ${maxId + 1}\n0000000000 65535 f \n`;
  for (let id = 1; id <= maxId; id++) {
    pdf += `${String(offsets[id]).padStart(10, '0')} 00000 n \n`;
  }
  pdf += `trailer\n<< /Size ${maxId + 1} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF\n`;

  return pdf;
}

export function archivedSnapshotPdfFileName(log: ActivityLogRecord): string {
  const reference = (log.orderNumber || log.id).replace(/[^A-Za-z0-9_-]+/g, '-');
  return `Trimble-Email-Snapshot-${reference}.pdf`;
}

export function downloadArchivedSnapshotPdf(log: ActivityLogRecord): void {
  const blob = new Blob([buildArchivedSnapshotPdf(log)], { type: 'application/pdf' });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = archivedSnapshotPdfFileName(log);
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
