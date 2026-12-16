import { useMemo } from 'react';
import {
  auditActionTypeLabel,
  formatAuditTableDateTime,
  resolveAuditRowJustificationAndNotes,
  resolveAuditRowRepFields,
  sortAuditTimelineNewestFirst,
  type AuditTimelineEntry,
} from '../../types/communicationAudit';

type AuditCommunicationHistoryTableProps = {
  entries: AuditTimelineEntry[];
};

type HistoryLogRow = {
  id: string;
  date: string;
  time: string;
  datetime: string;
  utcTitle: string;
  repId: string;
  repName: string;
  actionType: string;
  justification: string;
  recipient: string;
  notes: string;
};

function actionTypePillClass(actionType: string): string {
  if (actionType === 'Reply') return 'bg-[#1E5631]';
  if (actionType === 'Forward') return 'bg-[#121212]';
  return 'bg-[#0063A3]';
}

function mapEntriesToHistoryLogs(entries: AuditTimelineEntry[]): HistoryLogRow[] {
  return sortAuditTimelineNewestFirst(entries).map((entry) => {
    const { date, time, datetime, utcTitle } = formatAuditTableDateTime(entry.occurredAt);
    const { repId, repName } = resolveAuditRowRepFields(entry);
    const { justification, notes } = resolveAuditRowJustificationAndNotes(entry);
    return {
      id: entry.id,
      date,
      time,
      datetime,
      utcTitle,
      repId,
      repName,
      actionType: auditActionTypeLabel(entry.actionBadge),
      justification,
      recipient: entry.destinationEmail,
      notes,
    };
  });
}

/** Same Figma column order as AuditTable: Date/Time, Rep TID, Action type, Recipient, Audit details. */
export function AuditCommunicationHistoryTable({ entries }: AuditCommunicationHistoryTableProps) {
  const historyLogs = useMemo(() => mapEntriesToHistoryLogs(entries), [entries]);

  const hasHistory = historyLogs.length > 0;

  return (
    <section
      aria-labelledby="audit-history-heading"
      className="mb-6 rounded-lg border border-[#CBCDD6] bg-white p-6"
    >
      <h2 id="audit-history-heading" className="mb-3 text-sm font-bold text-[#121212]">
        Audit and Communication History
      </h2>

      {hasHistory ? (
        <div className="overflow-hidden rounded-lg border border-[#CBCDD6] bg-white">
          <table className="w-full table-fixed border-collapse text-left">
            <thead>
              <tr className="border-b border-[#CBCDD6] bg-[#F1F1F6] text-sm font-semibold text-[#252A2E]">
                <th scope="col" className="w-[18%] px-4 py-3">
                  Date/Time
                </th>
                <th scope="col" className="w-[18%] px-4 py-3">
                  Rep TID
                </th>
                <th scope="col" className="w-[14%] px-4 py-3">
                  Action type
                </th>
                <th scope="col" className="w-[20%] px-4 py-3">
                  Recipient
                </th>
                <th scope="col" className="w-[30%] px-4 py-3">
                  Audit details
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#CBCDD6] text-xs text-[#121212]">
              {historyLogs.map((log) => {
                const hasJustification = log.justification.trim() !== '';
                const summary = hasJustification ? log.justification : log.notes;
                const note = hasJustification && log.notes.trim() !== '' ? log.notes : '';
                return (
                  <tr key={log.id} className="transition-colors hover:bg-[#F8F9FA]">
                    <td className="px-4 py-3 align-top">
                      <time dateTime={log.datetime} title={log.utcTitle} className="block">
                        <div className="text-sm font-semibold text-[#121212]">{log.date}</div>
                        <div className="mt-0.5 text-xs font-normal text-[#525866]">{log.time}</div>
                      </time>
                    </td>
                    <td className="px-4 py-3 align-top">
                      <div className="text-sm font-semibold text-[#121212]">{log.repId}</div>
                      <div className="mt-0.5 text-xs font-normal text-[#525866]">{log.repName}</div>
                    </td>
                    <td className="px-4 py-3 align-top">
                      <span
                        className={`inline-block rounded px-2.5 py-0.5 text-[11px] font-bold text-white ${actionTypePillClass(log.actionType)}`}
                      >
                        {log.actionType}
                      </span>
                    </td>
                    <td
                      className="max-w-[140px] truncate px-4 py-3 align-top text-sm font-normal text-[#171C1E]"
                      title={log.recipient}
                    >
                      {log.recipient}
                    </td>
                    <td className="px-4 py-3 align-top text-xs text-[#121212]">
                      {summary ? (
                        <div className="text-sm font-semibold text-[#121212]">{summary}</div>
                      ) : (
                        '—'
                      )}
                      {note ? (
                        <div className="mt-0.5 whitespace-pre-wrap break-words text-xs font-normal not-italic text-[#6A6E79]">
                          Note: {note}
                        </div>
                      ) : null}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      ) : (
        <p className="text-xs text-[#525866]">
          No representative-initiated communication actions are recorded yet.
        </p>
      )}
    </section>
  );
}
