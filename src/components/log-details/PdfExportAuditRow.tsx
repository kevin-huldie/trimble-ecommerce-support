import type { AuditLog } from '../../types/communicationAudit';

type PdfExportAuditRowProps = {
  row: AuditLog;
  /** Stage 1: MVP uses the Rep Name-first column order. */
  stage1Mvp: boolean;
};

/** Audit history row for a local archived-snapshot PDF export. All cells are top-aligned. */
export function PdfExportAuditRow({ row, stage1Mvp }: PdfExportAuditRowProps) {
  const dateTimeCell = (
    <td className="px-3 py-2.5 align-top">
      <div className="text-xs font-semibold text-[#121212]">{row.date}</div>
      <div className="mt-0.5 text-[10px] font-normal text-[#525866]">{row.time}</div>
    </td>
  );

  const repCell = stage1Mvp ? (
    <td className="px-3 py-2.5 align-top">
      <div className="text-xs font-semibold text-[#121212]">{row.repName}</div>
      <div className="mt-0.5 text-[10px] font-normal text-[#525866]">{row.repId}</div>
    </td>
  ) : (
    <td className="px-3 py-2.5 align-top">
      <div className="text-xs font-semibold text-[#121212]">{row.repId}</div>
      <div className="mt-0.5 text-[10px] font-normal text-[#525866]">{row.repName}</div>
    </td>
  );

  return (
    <tr className="transition-colors hover:bg-[#F8F9FA]">
      {stage1Mvp ? (
        <>
          {repCell}
          {dateTimeCell}
        </>
      ) : (
        <>
          {dateTimeCell}
          {repCell}
        </>
      )}
      <td className="px-3 py-2.5 align-top">
        <span className="inline-block rounded bg-[#CBCED6] px-2.5 py-0.5 text-[11px] font-semibold text-[#171C1E]">
          {row.actionType}
        </span>
      </td>
      <td aria-label="No external recipient — local export" className="px-3 py-2.5 align-top text-xs">
        <span className="text-[#121212]">—</span>{' '}
        <span className="text-[#6A6E79]">(Local export)</span>
      </td>
      {stage1Mvp ? (
        // Mirrors MvpAuditDetailsCell so the Stage 1 typography matches its sibling rows.
        <td className="px-4 py-3 align-top text-xs text-gray-800">
          <span className="block break-words">{row.notes}</span>
        </td>
      ) : (
        // Mirrors the non-MVP justification cell (e.g. "Customer requested resend").
        <td className="px-3 py-2.5 align-top text-xs text-[#121212]">
          <div className="font-semibold text-[#121212]">{row.notes}</div>
        </td>
      )}
    </tr>
  );
}
