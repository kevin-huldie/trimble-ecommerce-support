import type { AuditLog } from '../../types/communicationAudit';
import type { LogDeliveryStatus } from '../../data/mockLogs';
import {
  auditLogMatchesSandboxDelivery,
  logMatchesSandboxTemplate,
  telemetryStreamWarning,
  useSandbox,
} from '../../context/SandboxContext';
import { getActivityLogById } from '../../data/mockLogs';

type AuditTableProps = {
  historyLogs: AuditLog[];
  /** Source log for template filtering when audit rows lack template metadata. */
  sourceLogId?: string;
};

/**
 * Figma column order, shared by the header and every body row (Resend, Forward, PDF Download).
 * Widths sum to 100%.
 */
const AUDIT_COLUMNS = [
  { label: 'Date/Time', width: 'w-[18%]' },
  { label: 'Rep TID', width: 'w-[18%]' },
  { label: 'Action type', width: 'w-[14%]' },
  { label: 'Recipient', width: 'w-[20%]' },
  { label: 'Audit details', width: 'w-[30%]' },
] as const;

const CELL_CLASS = 'px-3 py-2.5 align-top';
const PRIMARY_TEXT_CLASS = 'text-sm font-semibold text-[#121212]';
const SECONDARY_TEXT_CLASS = 'mt-0.5 text-xs font-normal text-[#525866]';
const ACTION_BADGE_BASE_CLASS = 'inline-block rounded px-2.5 py-0.5 text-[11px] font-bold';

function actionBadgeClass(actionType: string): string {
  if (actionType === 'PDF Download') return 'bg-[#CBCED6] text-[#171C1E]';
  if (actionType === 'Resend') return 'bg-[#0063A3] text-white';
  if (actionType === 'Reply') return 'bg-[#1E5631] text-white';
  return 'bg-[#121212] text-white';
}

/** Primary summary (justification when present, otherwise the internal note) and an optional note line. */
function auditDetails(row: AuditLog): { summary: string; note: string } {
  const justification = row.justification?.trim() ?? '';
  const notes = row.notes?.trim() ?? '';
  const hasJustification = justification !== '' && justification !== '—';
  if (!hasJustification) {
    return { summary: notes, note: '' };
  }
  const note = notes !== '' && notes !== '—' ? notes : '';
  return { summary: justification, note };
}

function RecipientCell({ row }: { row: AuditLog }) {
  if (row.kind === 'pdf-export') {
    return (
      <td aria-label="No external recipient — local export" className={`${CELL_CLASS} text-sm font-normal`}>
        <span className="text-[#171C1E]">—</span>{' '}
        <span className="text-[#6A6E79]">(Local export)</span>
      </td>
    );
  }
  return (
    <td
      className={`${CELL_CLASS} max-w-[160px] truncate text-sm font-normal text-[#171C1E]`}
      title={row.recipient}
    >
      {row.recipient}
    </td>
  );
}

/** One audit row in the Figma column order: Date/Time, Rep TID, Action type, Recipient, Audit details. */
function AuditRow({ row }: { row: AuditLog }) {
  const { summary, note } = auditDetails(row);
  return (
    <tr className="transition-colors hover:bg-[#F8F9FA]">
      <td className={CELL_CLASS}>
        <div className={PRIMARY_TEXT_CLASS}>{row.date}</div>
        <div className={SECONDARY_TEXT_CLASS}>{row.time}</div>
      </td>
      <td className={CELL_CLASS}>
        <div className={PRIMARY_TEXT_CLASS}>{row.repId}</div>
        <div className={SECONDARY_TEXT_CLASS}>{row.repName}</div>
      </td>
      <td className={CELL_CLASS}>
        <span className={`${ACTION_BADGE_BASE_CLASS} ${actionBadgeClass(row.actionType)}`}>
          {row.actionType}
        </span>
      </td>
      <RecipientCell row={row} />
      <td className={`${CELL_CLASS} text-xs text-[#121212]`}>
        {summary ? (
          <div className="text-sm font-semibold text-[#121212]">{summary}</div>
        ) : (
          <>
            <span aria-hidden="true">—</span>
            <span className="sr-only">No audit details recorded</span>
          </>
        )}
        {note ? (
          <div className="mt-0.5 break-words text-xs font-normal not-italic text-[#6A6E79]">Note: {note}</div>
        ) : null}
      </td>
    </tr>
  );
}

export function AuditTable({ historyLogs, sourceLogId }: AuditTableProps) {
  const { telemetryStream, deliveryStatus, templateType, featureScope } = useSandbox();
  const telemetryNotice =
    featureScope === 'DXPBK-1900' ? telemetryStreamWarning(telemetryStream) : null;

  const sourceLog = sourceLogId ? getActivityLogById(sourceLogId) : undefined;
  const templateGateOk =
    featureScope !== 'DXPBK-1900'
    || !sourceLog
    || logMatchesSandboxTemplate(sourceLog, templateType);

  const filteredHistory = historyLogs.filter((row) => {
    // Local PDF exports are not email dispatches, so sandbox delivery/template filters don't apply.
    if (row.kind === 'pdf-export') return true;
    if (featureScope !== 'DXPBK-1900') {
      return true;
    }
    const rowDelivery = inferRowDeliveryStatus(row);
    return (
      auditLogMatchesSandboxDelivery(rowDelivery, deliveryStatus)
      && templateGateOk
    );
  });

  const hasHistoryLogs = filteredHistory.length > 0;

  return (
    <section
      aria-labelledby="audit-history-heading"
      className="w-full rounded-lg border border-[#CBCDD6] bg-white p-6"
    >
      <h2 id="audit-history-heading" className="mb-3 text-sm font-bold text-[#121212]">
        Audit and Communication History
      </h2>
      {telemetryNotice ? (
        <p
          className="mb-3 rounded border border-[#E36C09] bg-[#FFF4E5] px-2 py-1.5 text-[11px] font-semibold text-[#7A4100]"
          role="alert"
        >
          {telemetryNotice}
        </p>
      ) : null}
      {featureScope === 'DXPBK-1900' && deliveryStatus !== 'all-dispatches' ? (
        <p className="mb-3 text-[11px] text-[#525866]" role="status">
          Sandbox delivery filter active — showing audit rows matching the simulated dispatch state.
        </p>
      ) : null}

      {hasHistoryLogs ? (
        <div className="overflow-hidden rounded-lg border border-[#CBCDD6] bg-white">
          <table className="w-full border-collapse text-left">
            <thead>
              <tr className="border-b border-[#CBCDD6] bg-[#F1F1F6]">
                {AUDIT_COLUMNS.map((column) => (
                  <th
                    key={column.label}
                    scope="col"
                    className={`${column.width} whitespace-nowrap px-3 py-2.5 text-left text-sm font-semibold text-[#252A2E]`}
                  >
                    {column.label}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-[#CBCDD6] text-xs text-[#121212]">
              {filteredHistory.map((row, index) => (
                <AuditRow key={`${row.kind ?? 'communication'}-${index}`} row={row} />
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <p className="text-xs text-[#525866]">
          {historyLogs.length > 0 && featureScope === 'DXPBK-1900'
            ? 'No audit rows match the current sandbox delivery or template simulation.'
            : 'No representative-initiated communication actions are recorded yet.'}
        </p>
      )}
    </section>
  );
}

/** Audit table rows do not carry delivery status; assume rep actions succeed as Delivered unless notes imply failure. */
function inferRowDeliveryStatus(row: AuditLog): LogDeliveryStatus {
  const notes = `${row.notes} ${row.justification}`.toLowerCase();
  if (notes.includes('bounce') || notes.includes('550')) {
    return 'Bounced';
  }
  if (notes.includes('pending') || notes.includes('hold')) {
    return 'Pending';
  }
  return 'Delivered';
}
