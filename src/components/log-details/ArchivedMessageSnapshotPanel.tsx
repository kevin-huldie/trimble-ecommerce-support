import { Download } from 'lucide-react';
import type { ActivityLogRecord } from '../../data/mockLogs';
import { ArchivedEmailPreview } from './ArchivedEmailPreview';

type ArchivedMessageSnapshotPanelProps = {
  log: ActivityLogRecord;
  onDownloadPdf: () => void;
};

export function ArchivedMessageSnapshotPanel({ log, onDownloadPdf }: ArchivedMessageSnapshotPanelProps) {
  return (
    <section
      aria-labelledby="archived-snapshot-heading"
      className="w-full rounded-lg border border-[#CBCDD6] bg-white p-6"
    >
      <div className="mb-4 flex items-center justify-between gap-2">
        <h2 id="archived-snapshot-heading" className="text-sm font-bold text-[#121212]">
          Archived Message Snapshot
        </h2>
        <div className="flex items-center">
          <span className="rounded bg-[#E2E8F0] px-2.5 py-0.5 text-[11px] font-semibold text-[#525866]">
            Read-only system record
          </span>
          <button
            type="button"
            onClick={onDownloadPdf}
            aria-label="Download archived message snapshot as PDF"
            className="ml-3 inline-flex items-center gap-1.5 rounded border border-[#252A2E] bg-[#FFFFFF] px-3 py-1 text-xs font-semibold text-[#171C1E] transition-colors hover:bg-[#F1F1F6] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0063A3]"
          >
            <Download className="h-3.5 w-3.5" aria-hidden="true" />
            Download PDF
          </button>
        </div>
      </div>

      <div className="max-h-[400px] w-full overflow-y-auto rounded border border-[#CBCDD6] bg-[#F8F9FA] p-4">
        <ArchivedEmailPreview log={log} />
      </div>

      <p className="mt-3 text-[11px] text-[#525866]">
        Communication logs are permanently archived in accordance with Trimble eCommerce compliance
        policies.
      </p>
    </section>
  );
}
