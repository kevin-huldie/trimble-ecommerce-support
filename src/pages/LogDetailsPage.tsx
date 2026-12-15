import { useCallback, useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { ActionSuccessToast } from '../components/log-details/ActionSuccessToast';
import { AuditTable } from '../components/log-details/AuditTable';
import { ArchivedMessageSnapshotPanel } from '../components/log-details/ArchivedMessageSnapshotPanel';
import { CommunicationActionsPanel } from '../components/log-details/CommunicationActionsPanel';
import { LogDetailsHeaderSection } from '../components/log-details/LogDetailsHeaderSection';
import { MessageMetadataSection } from '../components/log-details/MessageMetadataSection';
import { PdfDownloadToast } from '../components/log-details/PdfDownloadToast';
import { PortalShell } from '../components/PortalShell';
import {
  communicationActionsReadOnly,
  useReleaseStageView,
  useSandbox,
} from '../context/SandboxContext';
import { getActivityLogById, mockLogs } from '../data/mockLogs';
import { downloadArchivedSnapshotPdf } from '../utils/archivedSnapshotPdf';
import { formatCommunicationSuccessToastMessage } from '../utils/successToastMessages';
import {
  createPdfExportAuditLog,
  mapAuditTimelineEntryToAuditLog,
  type AuditLog,
  type AuditTimelineEntry,
} from '../types/communicationAudit';

const TOAST_DURATION_MS = 4000;

export function LogDetailsPage() {
  const { repRole, releaseStage } = useSandbox();
  const releaseStageView = useReleaseStageView();
  const actionsReadOnly = communicationActionsReadOnly(repRole, releaseStage);
  const { logId } = useParams<{ logId: string }>();
  const log = logId ? getActivityLogById(logId) || mockLogs[0] : mockLogs[0];

  const [historyLogs, setHistoryLogs] = useState<AuditLog[]>([]);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [pdfToastOpen, setPdfToastOpen] = useState(false);

  useEffect(() => {
    setHistoryLogs([]);
  }, [log.id]);

  const dismissToast = useCallback(() => setToastMessage(null), []);

  const handleDownloadPdf = useCallback(() => {
    downloadArchivedSnapshotPdf(log);
    setHistoryLogs((prev) => [createPdfExportAuditLog(new Date()), ...prev]);
    setPdfToastOpen(true);
  }, [log]);

  const handleCommunicationLogged = useCallback((entry: AuditTimelineEntry) => {
    setHistoryLogs((prev) => [mapAuditTimelineEntryToAuditLog(entry), ...prev]);
    setToastMessage(
      formatCommunicationSuccessToastMessage(entry.actionBadge, entry.destinationEmail),
    );
  }, []);

  useEffect(() => {
    if (!log) return;
    document.title = `Order Details: ${log.orderId} | Trimble Support Portal`;
  }, [log]);

  useEffect(() => {
    if (!toastMessage) return undefined;
    const timer = window.setTimeout(() => setToastMessage(null), TOAST_DURATION_MS);
    return () => window.clearTimeout(timer);
  }, [toastMessage]);

  useEffect(() => {
    if (!pdfToastOpen) return undefined;
    const timer = window.setTimeout(() => setPdfToastOpen(false), TOAST_DURATION_MS);
    return () => window.clearTimeout(timer);
  }, [pdfToastOpen]);

  return (
    <PortalShell hideSidebar>
      <div className="mx-auto min-h-screen max-w-6xl space-y-6 bg-white px-8 py-6 text-[#121212]">
        <LogDetailsHeaderSection log={log} />
        <MessageMetadataSection
          log={log}
          onSuccessToast={setToastMessage}
          isStage1Mvp={releaseStageView.isMVP}
          showAccountId={releaseStageView.showAccountIdMetadata}
          showSystemTelemetry={
            releaseStageView.showTriggeringEventMetadata &&
            releaseStageView.showSendGridTemplateId
          }
        />
        <ArchivedMessageSnapshotPanel log={log} onDownloadPdf={handleDownloadPdf} />

        <AuditTable
          historyLogs={historyLogs}
          sourceLogId={log.id}
          stage1Mvp={releaseStageView.useMvpAuditHistoryTable}
        />

        <CommunicationActionsPanel
          log={log}
          readOnly={actionsReadOnly}
          showAuditJustification={releaseStageView.showAuditJustification}
          onCommunicationLogged={handleCommunicationLogged}
        />
      </div>
      {toastMessage ? (
        <ActionSuccessToast message={toastMessage} onClose={dismissToast} />
      ) : null}
      <PdfDownloadToast open={pdfToastOpen} onClose={() => setPdfToastOpen(false)} />
    </PortalShell>
  );
}
