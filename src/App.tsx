import { Navigate, Route, Routes } from 'react-router-dom';
import { ConnectedSandboxUtilityBar } from './components/SandboxUtilityBar';
import { MainHeader } from './components/MainHeader';
import { SandboxDevNotes } from './components/SandboxDevNotes';
import { FeatureScopeRouteGuard } from './components/FeatureScopeRouteGuard';
import { SandboxProvider, useSandbox } from './context/SandboxContext';
import { ActivityLogsPage } from './pages/ActivityLogsPage';
import { HomePage } from './pages/HomePage';
import { LogDetailsPage } from './pages/LogDetailsPage';
import { TrialFrequencyCapSearchPage } from './pages/TrialFrequencyCapSearchPage';

/** Feature-scoped shell: the header and routes swap with the selected Feature scope. */
function AppShell() {
  const { featureScope } = useSandbox();

  return (
    <>
      {/* 1. Shared sandbox controls (primary row + feature-specific secondary row) */}
      <ConnectedSandboxUtilityBar />

      {/* 2. Feature-specific header: DXPBK-1900 dev notes baseline, DXPBK-2123 Trimble header */}
      {featureScope === 'DXPBK-1900' ? <SandboxDevNotes /> : <MainHeader />}

      {/* 3. Operational routes (DXPBK-2123 keeps users on the homepage) */}
      <FeatureScopeRouteGuard />
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/logs" element={<ActivityLogsPage />} />
        <Route path="/email-activity-logs" element={<ActivityLogsPage />} />
        <Route path="/logs/:logId" element={<LogDetailsPage />} />
        <Route path="/email-details-actions/:logId" element={<LogDetailsPage />} />
        <Route path="/trial-frequency-cap/search" element={<TrialFrequencyCapSearchPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </>
  );
}

export default function App() {
  return (
    <SandboxProvider>
      <AppShell />
    </SandboxProvider>
  );
}
