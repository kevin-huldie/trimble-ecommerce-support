import { useCallback, useEffect, useState, type FC } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  PURCHASE_TYPE_LABEL,
  REP_ROLE_LABEL,
  getReleaseStageViewFlags,
  useSandbox,
  type FeatureScopeId,
  type ReleaseStage,
  type SupportRepRole,
} from '../context/SandboxContext';
import {
  readSandboxSimError,
  SANDBOX_LEGACY_ERROR_PARAM,
  SANDBOX_SIM_ERROR_PARAM,
  sandboxErrorNavigationPath,
  type SandboxErrorState,
} from '../utils/sandboxErrorDeepLink';
import {
  releaseStageFromUrlParam,
  releaseStageToUrlParam,
  SANDBOX_STAGE_PARAM,
} from '../utils/sandboxReleaseStage';
import { DevNotesBanner } from './DevNotesBanner';

export type {
  SandboxErrorQueryValue,
  SandboxErrorState,
} from '../utils/sandboxErrorDeepLink';
export {
  EMAIL_ACTIVITY_LOGS_PATH,
  parseSandboxErrorState,
  SANDBOX_ERROR_QUERY_VALUES,
} from '../utils/sandboxErrorDeepLink';

// =========================================================================
// SHARED PRIMARY ROW (always visible): Feature Scope + Release Stage
// =========================================================================

const FEATURE_SCOPE_OPTIONS: { value: FeatureScopeId; label: string }[] = [
  { value: 'DXPBK-1900', label: 'DXPBK-1900 | Establish Repository for All Customer Emails' },
  { value: 'DXPBK-2123', label: 'DXPBK-2123 | Enhance Support Portal to Restrict Access By Role' },
];

const RELEASE_STAGE_OPTIONS: ReleaseStage[] = [
  'Stage 1: MVP',
  'Stage 2: Enhanced',
  'Stage 3: North Star',
];

// =========================================================================
// DXPBK-1900 STYLING (finalized baseline from main)
// =========================================================================

const SANDBOX_FIELD_LABEL_CLASS =
  'mr-2 whitespace-nowrap text-xs font-bold text-[#d0d3d9]';

const ERROR_STATE_LABEL_CLASS =
  'mr-2 whitespace-nowrap text-xs font-bold text-[#E2E7EC]';

const PRIMARY_READ_ONLY_VALUE_CLASS =
  'inline-flex min-h-[1.625rem] min-w-[8rem] max-w-[min(100%,28rem)] cursor-default select-text items-center rounded border border-[#3B424C] bg-[#1E2227] px-2.5 py-1 text-xs font-normal text-[#ffffff]';

const PRIMARY_READ_ONLY_VALUE_FILL_CLASS =
  'inline-flex min-h-[1.625rem] min-w-0 flex-1 cursor-default select-text items-center rounded border border-[#3B424C] bg-[#1E2227] px-2.5 py-1 text-xs font-normal text-[#ffffff]';

const FEATURE_CONTROL_SELECT_CLASS =
  'cursor-pointer rounded border border-[#3B424C] bg-[#1E2227] px-2.5 py-1 text-xs text-[#ffffff] outline-none focus:border-[#0063A3] focus:ring-1 focus:ring-[#0063A3]';

const FEATURE_RELEASE_STAGE_SELECT_CLASS = `sandbox-feature-release-stage-select ${FEATURE_CONTROL_SELECT_CLASS}`;

const FEATURE_ERROR_STATE_SELECT_CLASS = `sandbox-feature-error-state-select ${FEATURE_CONTROL_SELECT_CLASS}`;

const RELEASE_STAGE_OPTION_STYLE = {
  color: '#ffffff',
  backgroundColor: '#1E2227',
} as const;

function PrimaryReadOnlyField({
  label,
  value,
  fill = false,
}: {
  label: string;
  value: string;
  fill?: boolean;
}) {
  return (
    <div
      className={
        fill
          ? 'flex min-w-[12rem] flex-1 items-center'
          : 'flex min-w-0 shrink-0 items-center'
      }
    >
      <span className={SANDBOX_FIELD_LABEL_CLASS}>{label}</span>
      <span
        className={fill ? PRIMARY_READ_ONLY_VALUE_FILL_CLASS : PRIMARY_READ_ONLY_VALUE_CLASS}
        aria-readonly="true"
      >
        {value}
      </span>
    </div>
  );
}

function Dxpbk1900FeatureControls({
  releaseStage,
  currentErrorParam,
  onErrorStateNavigation,
}: {
  releaseStage: ReleaseStage;
  currentErrorParam: SandboxErrorState;
  onErrorStateNavigation: (value: string) => void;
}) {
  return (
    <div className="mt-2 flex w-full flex-wrap items-center gap-6 border-t border-[#1E2227] pt-2 text-xs">
      <div className="flex items-center whitespace-nowrap text-xs">
        <span className="mr-1.5 font-mono text-[#9EA8B6]">↳</span>
        <span className="font-bold text-[#d0d3d9]">Feature Controls (DXPBK-1900):</span>
      </div>
      <div className="flex min-w-0 items-center">
        <label htmlFor="feature-error-state" className={ERROR_STATE_LABEL_CLASS}>
          Error State:
        </label>
        <select
          id="feature-error-state"
          name="feature-error-state"
          value={currentErrorParam}
          onChange={(e) => onErrorStateNavigation(e.target.value)}
          className={FEATURE_ERROR_STATE_SELECT_CLASS}
        >
          <option value="none" style={RELEASE_STAGE_OPTION_STYLE}>
            None (Clean Baseline)
          </option>
          <optgroup label="Email Activity Logs">
            <option value="search-inline" style={RELEASE_STAGE_OPTION_STYLE}>
              Search: Inline Field Error
            </option>
            <option value="search-zero" style={RELEASE_STAGE_OPTION_STYLE}>
              Search: Zero Results Found
            </option>
            <option value="filter-inline" style={RELEASE_STAGE_OPTION_STYLE}>
              Advanced Filters: Inline Field Errors
            </option>
            <option value="filter-zero" style={RELEASE_STAGE_OPTION_STYLE}>
              Advanced Filters: Zero Results Found
            </option>
          </optgroup>
          <optgroup label="Email Details & Actions">
            <option value="recipient-inline" style={RELEASE_STAGE_OPTION_STYLE}>
              To / CC / BCC Inline Errors
            </option>
            {getReleaseStageViewFlags(releaseStage).showAuditJustification ? (
              <option value="justification-missing" style={RELEASE_STAGE_OPTION_STYLE}>
                Missing Audit Justification Error
              </option>
            ) : null}
            <option value="subject-missing" style={RELEASE_STAGE_OPTION_STYLE}>
              Missing Subject Line Error
            </option>
          </optgroup>
        </select>
      </div>
    </div>
  );
}

// =========================================================================
// DXPBK-2123 STYLING (role-restricted feature bar)
// =========================================================================

const DXPBK_2123_SELECT_CLASS =
  'rounded border border-[#2A2E33] bg-[#111315] px-3 py-1.5 font-normal text-white focus:border-[#0063A3] focus:outline-none focus:ring-1 focus:ring-[#0063A3]';

/** Role dropdown options (value = role, label = display text), sorted A–Z by label. */
const DXPBK_2123_ROLE_OPTIONS_UNSORTED: { value: SupportRepRole; label: string }[] = [
  { value: 'Customer Support', label: 'Customer Support' },
  { value: 'E-Payments Team', label: 'E-Payments Team' },
  { value: 'Administrator', label: 'Administrator' },
  { value: 'Product & Promo Support', label: 'Product & Promo Support' },
  { value: 'Basic Access', label: 'Basic Access' },
];
const DXPBK_2123_ROLE_OPTIONS = [...DXPBK_2123_ROLE_OPTIONS_UNSORTED].sort((a, b) =>
  a.label.localeCompare(b.label),
);

export type SandboxUtilityBarProps = {
  featureScope: FeatureScopeId;
  onFeatureScopeChange: (value: FeatureScopeId) => void;
  isCollapsed: boolean;
  onToggleCollapsed: () => void;
  releaseStage: ReleaseStage;
  onReleaseStageChange: (value: ReleaseStage) => void;
  currentErrorParam: SandboxErrorState;
  onErrorStateNavigation: (value: string) => void;
  currentRole: SupportRepRole;
  onRoleChange: (value: SupportRepRole) => void;
  visibleModuleCountString: string;
};

/** DXPBK-1900 bar: finalized baseline layout from main, with Feature Scope + Release Stage in the primary row. */
function Dxpbk1900UtilityBar({
  featureScope,
  onFeatureScopeChange,
  isCollapsed,
  onToggleCollapsed,
  releaseStage,
  onReleaseStageChange,
  currentErrorParam,
  onErrorStateNavigation,
}: SandboxUtilityBarProps) {
  return (
    <header
      className="sticky top-0 z-[60] w-full border-b border-[#2B3037] bg-[#121518] px-4 py-2 font-[family-name:var(--font-open-sans,'Open_Sans',sans-serif)] text-white"
      role="region"
      aria-label="Prototype sandbox controls"
    >
      <div className="w-full">
        <div className="flex w-full flex-wrap items-center justify-between gap-4">
          <div className="flex min-w-0 flex-1 flex-wrap items-center gap-4">
            <span className="shrink-0 whitespace-nowrap text-[13px] font-bold tracking-tight text-white">
              Trimble Prototype Sandbox
            </span>
            <div className="flex min-w-0 items-center">
              <label htmlFor="feature-scope-select" className={SANDBOX_FIELD_LABEL_CLASS}>
                Feature Scope:
              </label>
              <select
                id="feature-scope-select"
                name="feature-scope-select"
                value={featureScope}
                onChange={(e) => onFeatureScopeChange(e.target.value as FeatureScopeId)}
                className={FEATURE_CONTROL_SELECT_CLASS}
              >
                {FEATURE_SCOPE_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value} style={RELEASE_STAGE_OPTION_STYLE}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>
            <div className="flex min-w-0 items-center">
              <label htmlFor="feature-release-stage" className={SANDBOX_FIELD_LABEL_CLASS}>
                Release Stage:
              </label>
              <select
                id="feature-release-stage"
                name="feature-release-stage"
                value={releaseStage}
                onChange={(e) => onReleaseStageChange(e.target.value as ReleaseStage)}
                className={FEATURE_RELEASE_STAGE_SELECT_CLASS}
              >
                {RELEASE_STAGE_OPTIONS.map((stage) => (
                  <option key={stage} value={stage} style={RELEASE_STAGE_OPTION_STYLE}>
                    {stage}
                  </option>
                ))}
              </select>
            </div>
            <PrimaryReadOnlyField label="Support Rep Role:" value={REP_ROLE_LABEL} />
            <PrimaryReadOnlyField label="Purchase Type:" value={PURCHASE_TYPE_LABEL} />
          </div>
          <button
            type="button"
            onClick={onToggleCollapsed}
            aria-expanded={!isCollapsed}
            aria-label="Toggle Sandbox Controls"
            className="shrink-0 rounded border border-[#3B424C] bg-[#1E2227] px-2.5 py-0.5 font-mono text-xs text-white transition-colors hover:bg-[#2B3037] focus:border-[#0063A3] focus:outline-none focus:ring-1 focus:ring-[#0063A3]"
          >
            {isCollapsed ? '+' : '−'}
          </button>
        </div>

        {!isCollapsed ? (
          <Dxpbk1900FeatureControls
            releaseStage={releaseStage}
            currentErrorParam={currentErrorParam}
            onErrorStateNavigation={onErrorStateNavigation}
          />
        ) : null}
      </div>
    </header>
  );
}

/** DXPBK-2123 bar: role-restricted secondary row (Role selector + Visible Modules). */
function Dxpbk2123UtilityBar({
  featureScope,
  onFeatureScopeChange,
  isCollapsed,
  onToggleCollapsed,
  releaseStage,
  onReleaseStageChange,
  currentRole,
  onRoleChange,
  visibleModuleCountString,
}: SandboxUtilityBarProps) {
  return (
    <header
      aria-label="Trimble prototype sandbox environment controls"
      className="sticky top-0 z-50 w-full font-sans antialiased bg-[#111315] border-b border-[#2A2E33] text-white"
    >
      {/* PRIMARY ROW: Feature Scope + Release Stage (always visible) */}
      <div className="mx-auto flex w-full items-center justify-between border-b border-[#2A2E33] bg-[#111315] px-4 py-2 font-sans text-xs text-white">
        <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
          <span className="whitespace-nowrap text-[13px] font-bold tracking-tight text-white">
            Trimble Prototype Sandbox
          </span>

          <div className="flex items-center gap-2">
            <label htmlFor="feature-scope-select" className="whitespace-nowrap font-bold text-white">
              Feature Scope:
            </label>
            <select
              id="feature-scope-select"
              value={featureScope}
              onChange={(e) => onFeatureScopeChange(e.target.value as FeatureScopeId)}
              className={DXPBK_2123_SELECT_CLASS}
            >
              {FEATURE_SCOPE_OPTIONS.map((option) => (
                <option key={option.value} value={option.value} className="bg-[#111315] text-white">
                  {option.label}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-2">
            <label htmlFor="release-stage-select" className="whitespace-nowrap font-bold text-white">
              Release Stage:
            </label>
            <select
              id="release-stage-select"
              value={releaseStage}
              onChange={(e) => onReleaseStageChange(e.target.value as ReleaseStage)}
              className={DXPBK_2123_SELECT_CLASS}
            >
              {RELEASE_STAGE_OPTIONS.map((stage) =>
                stage === 'Stage 3: North Star' ? (
                  <option
                    key={stage}
                    value={stage}
                    disabled
                    className="bg-[#111315] text-[#5C6670] cursor-not-allowed"
                  >
                    Stage 3: North Star (Disabled)
                  </option>
                ) : (
                  <option key={stage} value={stage} className="bg-[#111315] text-white">
                    {stage}
                  </option>
                ),
              )}
            </select>
          </div>

          <div className="flex items-center gap-2">
            <span className="whitespace-nowrap font-bold text-white">Purchase Type:</span>
            <div
              aria-readonly="true"
              className="inline-flex items-center rounded border border-[#2A2E33] bg-[#111315] px-3 py-1.5 font-normal text-white select-none"
            >
              {PURCHASE_TYPE_LABEL}
            </div>
          </div>
        </div>

        <div className="ml-4 flex items-center">
          <button
            type="button"
            onClick={onToggleCollapsed}
            aria-expanded={!isCollapsed}
            aria-label={isCollapsed ? 'Expand sandbox controls' : 'Collapse sandbox controls'}
            className="flex h-7 w-7 items-center justify-center rounded border border-[#2A2E33] bg-[#111315] text-white transition hover:bg-[#1E2226] focus:outline-none focus:ring-1 focus:ring-[#0063A3]"
          >
            <span className="select-none text-sm font-bold leading-none">
              {isCollapsed ? '+' : '−'}
            </span>
          </button>
        </div>
      </div>

      {/* SECONDARY ROW: DXPBK-2123 role-restricted feature controls */}
      {!isCollapsed && (
        <div className="mx-auto flex w-full flex-wrap items-center gap-x-6 gap-y-2 border-b border-[#2A2E33] bg-[#16181A] px-4 py-2 font-sans text-xs text-white">
          <div className="flex items-center gap-1.5 whitespace-nowrap">
            <span className="font-mono text-sm leading-none text-[#8C9BA5]">↳</span>
            <span className="font-bold text-white">Feature Controls (DXPBK-2123):</span>
          </div>

          <div className="flex items-center gap-2">
            <label htmlFor="role-select" className="whitespace-nowrap font-bold text-white">
              Support Rep Role:
            </label>
            <select
              id="role-select"
              value={currentRole}
              onChange={(e) => onRoleChange(e.target.value as SupportRepRole)}
              className={DXPBK_2123_SELECT_CLASS}
            >
              {DXPBK_2123_ROLE_OPTIONS.map((option) => (
                <option key={option.value} value={option.value} className="bg-[#111315] text-white">
                  {option.label}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-2">
            <span className="whitespace-nowrap font-bold text-white">Visible Modules:</span>
            <div
              aria-readonly="true"
              aria-live="polite"
              className="inline-flex items-center rounded border border-[#2A2E33] bg-[#111315] px-3 py-1.5 font-normal text-white select-none"
            >
              {visibleModuleCountString}
            </div>
          </div>
        </div>
      )}

      <DevNotesBanner />
    </header>
  );
}

/**
 * Presentational switch: the primary row is shared, and the secondary row swaps by featureScope.
 * DXPBK-1900 renders the finalized baseline controls; DXPBK-2123 renders the role-restricted controls.
 */
export const SandboxUtilityBar: FC<SandboxUtilityBarProps> = (props) =>
  props.featureScope === 'DXPBK-1900' ? (
    <Dxpbk1900UtilityBar {...props} />
  ) : (
    <Dxpbk2123UtilityBar {...props} />
  );

/** Wired to `SandboxProvider` — used in `App.tsx`. */
export const ConnectedSandboxUtilityBar: FC = () => {
  const [isCollapsed, setIsCollapsed] = useState(false);
  const {
    featureScope,
    setFeatureScope,
    releaseStage,
    setReleaseStage,
    currentRole,
    setCurrentRole,
    visibleModuleCountString,
  } = useSandbox();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  const currentErrorParam = readSandboxSimError(searchParams);

  // Sync the stage from `?stage=` only when that param changes. Syncing on every stage change can
  // revert a stage that was just set in state while the URL update is still pending.
  const stageParam = searchParams.get(SANDBOX_STAGE_PARAM);
  useEffect(() => {
    const fromUrl = releaseStageFromUrlParam(stageParam);
    if (fromUrl) {
      setReleaseStage(fromUrl);
    }
  }, [stageParam, setReleaseStage]);

  const clearSimErrorFromUrl = useCallback(() => {
    setSearchParams(
      (prev) => {
        const next = new URLSearchParams(prev);
        next.delete(SANDBOX_SIM_ERROR_PARAM);
        next.delete(SANDBOX_LEGACY_ERROR_PARAM);
        return next;
      },
      { replace: true },
    );
  }, [setSearchParams]);

  const handleReleaseStageChange = useCallback(
    (stage: ReleaseStage) => {
      setReleaseStage(stage);
      setSearchParams(
        (prev) => {
          const next = new URLSearchParams(prev);
          next.set(SANDBOX_STAGE_PARAM, releaseStageToUrlParam(stage));
          if (
            getReleaseStageViewFlags(stage).isMVP
            && readSandboxSimError(prev) === 'justification-missing'
          ) {
            next.delete(SANDBOX_SIM_ERROR_PARAM);
            next.delete(SANDBOX_LEGACY_ERROR_PARAM);
          }
          return next;
        },
        { replace: true },
      );
    },
    [setReleaseStage, setSearchParams],
  );

  // DXPBK-2123 offers only Stage 1 and Stage 2, so Stage 3 falls back to Stage 2 when switching scope.
  const handleFeatureScopeChange = useCallback(
    (scope: FeatureScopeId) => {
      setFeatureScope(scope);
      if (scope === 'DXPBK-2123' && releaseStage === 'Stage 3: North Star') {
        handleReleaseStageChange('Stage 2: Enhanced');
      }
    },
    [setFeatureScope, releaseStage, handleReleaseStageChange],
  );

  useEffect(() => {
    if (
      getReleaseStageViewFlags(releaseStage).isMVP
      && currentErrorParam === 'justification-missing'
    ) {
      clearSimErrorFromUrl();
    }
  }, [releaseStage, currentErrorParam, clearSimErrorFromUrl]);

  const handleErrorStateNavigation = useCallback(
    (value: string) => {
      const path = sandboxErrorNavigationPath(value);
      const stageParam = releaseStageToUrlParam(releaseStage);
      if (value === 'none') {
        navigate(path);
        return;
      }
      const separator = path.includes('?') ? '&' : '?';
      navigate(`${path}${separator}${SANDBOX_STAGE_PARAM}=${encodeURIComponent(stageParam)}`);
    },
    [navigate, releaseStage],
  );

  return (
    <SandboxUtilityBar
      featureScope={featureScope}
      onFeatureScopeChange={handleFeatureScopeChange}
      isCollapsed={isCollapsed}
      onToggleCollapsed={() => setIsCollapsed((prev) => !prev)}
      releaseStage={releaseStage}
      onReleaseStageChange={handleReleaseStageChange}
      currentErrorParam={currentErrorParam}
      onErrorStateNavigation={handleErrorStateNavigation}
      currentRole={currentRole}
      onRoleChange={setCurrentRole}
      visibleModuleCountString={visibleModuleCountString}
    />
  );
};
