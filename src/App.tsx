import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { DashboardView } from './components/DashboardView';
import { FactoryOverviewView } from './components/FactoryOverviewView';
import { HistoryForecastView } from './components/HistoryForecastView';
import { InnovationView } from './components/InnovationView';
import { LeaveControlView } from './components/LeaveControlView';
import { LineManagementView } from './components/LineManagementView';
import { LogicFlowchartView } from './components/LogicFlowchartView';
import { MixModelView } from './components/MixModelView';
import { ActiveTab, Sidebar } from './components/Sidebar';
import { SimulationView } from './components/SimulationView';
import { StandardsSettingsView } from './components/StandardsSettingsView';
import { StdManpowerView } from './components/StdManpowerView';
import { SummaryOutlookView } from './components/SummaryOutlookView';
import { TopBar } from './components/TopBar';
import { DEFAULT_LEAVE_TRACKER_DATA } from './data/leaveTrackerData';
import { DEFAULT_MIX_MODEL_DATA } from './data/mixModelData';
import { DEFAULT_STD_MANPOWER } from './data/stdManpowerData';
import { useLanguage } from './i18n/LanguageContext';
import {
  HistoricalRecord,
  IEConfig,
  LeaveControlConfig,
  LeaveDailyRecord,
  LeaveTrackerData,
  MixModelData,
  OutlookScenario,
  StdManpowerData,
} from './types/manpower';
import { exportDailyManpowerExcel } from './utils/excelExport';
import {
  calculateFactoryManpower,
  calculateMixModelManpower,
  DEFAULT_IE_CONFIG,
  generateManpowerForecast,
  generateMPOutlook,
  normalizeUnifiedMixData,
} from './utils/ieCalculator';

function formatNowTime(): string {
  const now = new Date();
  return now.toTimeString().slice(0, 8);
}

export default function App() {
  const { t } = useLanguage();
  const [activeTab, setActiveTab] = useState<ActiveTab>('dashboard');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [config, setConfig] = useState<IEConfig>(DEFAULT_IE_CONFIG);
  const [history, setHistory] = useState<HistoricalRecord[]>([]);
  const [stdManpower, setStdManpower] = useState<StdManpowerData>(DEFAULT_STD_MANPOWER);
  const [mixModel, setMixModel] = useState<MixModelData>(DEFAULT_MIX_MODEL_DATA);
  const [leaveTracker, setLeaveTracker] = useState<LeaveTrackerData>(
    DEFAULT_LEAVE_TRACKER_DATA
  );
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [isSaving, setIsSaving] = useState(false);
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);
  const [lastSavedAt, setLastSavedAt] = useState<string | null>(null);
  const [saveMessage, setSaveMessage] = useState<string | null>(null);

  const saveTimerRef = useRef<number | null>(null);
  const stdTimerRef = useRef<number | null>(null);
  const mixTimerRef = useRef<number | null>(null);
  const isInitialLoadRef = useRef(true);

  useEffect(() => {
    let cancelled = false;
    async function fetchState() {
      try {
        const res = await fetch('/api/state');
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const data = (await res.json()) as {
          config?: IEConfig;
          history?: HistoricalRecord[];
          stdManpower?: StdManpowerData;
          mixModel?: MixModelData;
          leaveTracker?: LeaveTrackerData;
        };
        if (!cancelled) {
          if (data.config) {
            setConfig({
              ...DEFAULT_IE_CONFIG,
              ...data.config,
              lineA: { ...DEFAULT_IE_CONFIG.lineA, ...(data.config.lineA ?? {}) },
              lineB: { ...DEFAULT_IE_CONFIG.lineB, ...(data.config.lineB ?? {}) },
            });
          }
          if (Array.isArray(data.history)) setHistory(data.history);
          if (data.stdManpower) setStdManpower(data.stdManpower);
          if (data.mixModel) {
            setMixModel(
              normalizeUnifiedMixData({
                ...DEFAULT_MIX_MODEL_DATA,
                ...data.mixModel,
                lineA: data.mixModel.lineA ?? DEFAULT_MIX_MODEL_DATA.lineA,
                block1: data.mixModel.block1 ?? DEFAULT_MIX_MODEL_DATA.block1,
                block2: data.mixModel.block2 ?? DEFAULT_MIX_MODEL_DATA.block2,
              })
            );
          }
          if (data.leaveTracker) {
            setLeaveTracker({
              control: {
                ...DEFAULT_LEAVE_TRACKER_DATA.control,
                ...(data.leaveTracker.control ?? {}),
              },
              records: Array.isArray(data.leaveTracker.records)
                ? data.leaveTracker.records
                : DEFAULT_LEAVE_TRACKER_DATA.records,
            });
          }
          setLoadError(null);
          setHasUnsavedChanges(false);
        }
      } catch (err) {
        if (!cancelled) {
          setLoadError(
            err instanceof Error ? err.message : 'Unable to load server state'
          );
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
          isInitialLoadRef.current = false;
        }
      }
    }
    fetchState();
    return () => {
      cancelled = true;
    };
  }, []);

  const result = useMemo(() => calculateFactoryManpower(config), [config]);
  const forecast = useMemo(
    () => generateManpowerForecast(history, config, 7),
    [history, config]
  );
  const mixResults = useMemo(
    () => calculateMixModelManpower(mixModel, config),
    [mixModel, config]
  );

  const buildTodaySnapshot = useCallback((cfg: IEConfig): HistoricalRecord => {
    const calc = calculateFactoryManpower(cfg);
    const today = new Date().toISOString().slice(0, 10);
    const shortage = Math.max(0, calc.totalRequiredPerShift - calc.totalActualOnHandPerShift);
    let status: HistoricalRecord['status'] = 'nominal';
    if (shortage > cfg.shortageThresholdPeople) status = 'shortage';
    else if (shortage > 0 || calc.overallUtilizationPercent >= cfg.capacityWarningPercent) {
      status = 'warning';
    }

    return {
      id: `rec_${today}`,
      date: today,
      productionPlan: cfg.productionPlan,
      actualOutput: cfg.productionPlan,
      lineAEff: cfg.lineA.efficiency,
      lineBEff: cfg.lineB.efficiency,
      requiredPerShift: calc.totalRequiredPerShift,
      actualOnHandPerShift: calc.totalActualOnHandPerShift,
      shortagePerShift: shortage,
      effectiveUpph: calc.effectiveFactoryUpph,
      status,
      notes: cfg.autoSaveMode
        ? `Auto-Save (${cfg.allocationMode})`
        : `Manual Snapshot (${cfg.allocationMode})`,
    };
  }, []);

  const persistFullState = useCallback(
    async (cfg: IEConfig, syncHistorySnapshot: boolean) => {
      setIsSaving(true);
      try {
        const cfgRes = await fetch('/api/config', {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(cfg),
        });
        if (!cfgRes.ok) throw new Error('Save config failed');

        if (syncHistorySnapshot) {
          const snapshot = buildTodaySnapshot(cfg);
          const histRes = await fetch('/api/history', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(snapshot),
          });
          if (histRes.ok) {
            const data = (await histRes.json()) as { history: HistoricalRecord[] };
            setHistory(data.history);
          }
        }

        setHasUnsavedChanges(false);
        setLastSavedAt(formatNowTime());
      } finally {
        setIsSaving(false);
      }
    },
    [buildTodaySnapshot]
  );

  const persistStdManpower = useCallback(async (data: StdManpowerData) => {
    setIsSaving(true);
    try {
      const res = await fetch('/api/std-manpower', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      if (res.ok) {
        setLastSavedAt(formatNowTime());
      }
    } finally {
      setIsSaving(false);
    }
  }, []);

  const persistMixModel = useCallback(async (data: MixModelData) => {
    setIsSaving(true);
    try {
      const normalized = normalizeUnifiedMixData(data);
      const res = await fetch('/api/mix-model', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(normalized),
      });
      if (res.ok) {
        setLastSavedAt(formatNowTime());
      }
    } finally {
      setIsSaving(false);
    }
  }, []);

  // Auto-Save Mode effect for IE Config & today's snapshot
  useEffect(() => {
    if (isInitialLoadRef.current || loading) return;
    if (!config.autoSaveMode) return;

    if (saveTimerRef.current) {
      window.clearTimeout(saveTimerRef.current);
    }
    saveTimerRef.current = window.setTimeout(() => {
      persistFullState(config, true).catch(() => {
        // Retry on next edit
      });
    }, 550);

    return () => {
      if (saveTimerRef.current) {
        window.clearTimeout(saveTimerRef.current);
      }
    };
  }, [config, loading, persistFullState]);

  const handleUpdateConfig = useCallback((updater: (prev: IEConfig) => IEConfig) => {
    setConfig((prev) => updater(prev));
    setHasUnsavedChanges(true);
  }, []);

  const handleUpdateStdManpower = useCallback(
    (next: StdManpowerData) => {
      setStdManpower(next);
      if (config.autoSaveMode) {
        if (stdTimerRef.current) window.clearTimeout(stdTimerRef.current);
        stdTimerRef.current = window.setTimeout(() => {
          persistStdManpower(next).catch(() => undefined);
        }, 450);
      } else {
        setHasUnsavedChanges(true);
      }
    },
    [config.autoSaveMode, persistStdManpower]
  );

  const handleUpdateMixModel = useCallback(
    (next: MixModelData) => {
      const unified = normalizeUnifiedMixData(next);
      setMixModel(unified);
      if (config.autoSaveMode) {
        if (mixTimerRef.current) window.clearTimeout(mixTimerRef.current);
        mixTimerRef.current = window.setTimeout(() => {
          persistMixModel(unified).catch(() => undefined);
        }, 450);
      } else {
        setHasUnsavedChanges(true);
      }
    },
    [config.autoSaveMode, persistMixModel]
  );

  const handleResetStdManpower = useCallback(() => {
    setStdManpower(DEFAULT_STD_MANPOWER);
    persistStdManpower(DEFAULT_STD_MANPOWER).catch(() => undefined);
    setSaveMessage('STD Reset');
    window.setTimeout(() => setSaveMessage(null), 2500);
  }, [persistStdManpower]);

  const handleResetMixModel = useCallback(() => {
    setMixModel(DEFAULT_MIX_MODEL_DATA);
    persistMixModel(DEFAULT_MIX_MODEL_DATA).catch(() => undefined);
    setSaveMessage('Mix-Model Reset');
    window.setTimeout(() => setSaveMessage(null), 2500);
  }, [persistMixModel]);

  const handleApplyStdToOnHand = useCallback(
    (lineAPerShift: number, lineBPerShift: number) => {
      setConfig((prev) => ({
        ...prev,
        lineA: { ...prev.lineA, actualOnHandPerShift: lineAPerShift },
        lineB: { ...prev.lineB, actualOnHandPerShift: lineBPerShift },
      }));
      setHasUnsavedChanges(true);
      setSaveMessage(`On-Hand: A:${lineAPerShift} / B:${lineBPerShift}`);
      window.setTimeout(() => setSaveMessage(null), 3000);
    },
    []
  );

  const handleToggleAutoSave = useCallback(
    async (enabled: boolean) => {
      const nextCfg: IEConfig = { ...config, autoSaveMode: enabled };
      setConfig(nextCfg);
      if (enabled) {
        await persistFullState(nextCfg, true);
        await persistStdManpower(stdManpower);
        await persistMixModel(mixModel);
        setSaveMessage('Auto-Save ON');
        window.setTimeout(() => setSaveMessage(null), 2500);
      } else {
        await fetch('/api/config', {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ autoSaveMode: false }),
        }).catch(() => undefined);
        setSaveMessage('Manual Mode');
        window.setTimeout(() => setSaveMessage(null), 2500);
      }
    },
    [config, stdManpower, mixModel, persistFullState, persistStdManpower, persistMixModel]
  );

  const handleResetBaseline = useCallback(() => {
    setConfig((prev) => ({
      ...DEFAULT_IE_CONFIG,
      autoSaveMode: prev.autoSaveMode,
    }));
    setHasUnsavedChanges(true);
  }, []);

  const handleAddRecord = useCallback(async (record: HistoricalRecord) => {
    const res = await fetch('/api/history', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(record),
    });
    if (!res.ok) throw new Error('Failed to save record');
    const data = (await res.json()) as { history: HistoricalRecord[] };
    setHistory(data.history);
  }, []);

  const handleDeleteRecord = useCallback(async (id: string) => {
    const res = await fetch(`/api/history/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    });
    if (!res.ok) throw new Error('Failed to delete record');
    const data = (await res.json()) as { history: HistoricalRecord[] };
    setHistory(data.history);
  }, []);

  const handleUpdateLeaveControl = useCallback(
    async (nextControl: LeaveControlConfig) => {
      setLeaveTracker((prev) => ({ ...prev, control: nextControl }));
      const res = await fetch('/api/leave-tracker', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ control: nextControl }),
      });
      if (res.ok) {
        setLastSavedAt(formatNowTime());
      }
    },
    []
  );

  const handleSaveLeaveRecord = useCallback(async (record: LeaveDailyRecord) => {
    const res = await fetch('/api/leave-tracker/record', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(record),
    });
    if (!res.ok) throw new Error('Failed to save leave record');
    const data = (await res.json()) as { leaveTracker: LeaveTrackerData };
    setLeaveTracker(data.leaveTracker);
    setLastSavedAt(formatNowTime());
  }, []);

  const handleDeleteLeaveRecord = useCallback(async (id: string) => {
    const res = await fetch(`/api/leave-tracker/record/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    });
    if (!res.ok) throw new Error('Failed to delete leave record');
    const data = (await res.json()) as { leaveTracker: LeaveTrackerData };
    setLeaveTracker(data.leaveTracker);
    setLastSavedAt(formatNowTime());
  }, []);

  const handleSyncAbsenteeismConfig = useCallback((lineAPct: number, lineBPct: number) => {
    setConfig((prev) => ({
      ...prev,
      lineA: { ...prev.lineA, absenteeismPercent: lineAPct },
      lineB: { ...prev.lineB, absenteeismPercent: lineBPct },
    }));
    setHasUnsavedChanges(true);
    setSaveMessage(`Absenteeism: A ${lineAPct}% / B ${lineBPct}%`);
    window.setTimeout(() => setSaveMessage(null), 3000);
  }, []);

  const handleSaveToday = useCallback(async () => {
    setSaveMessage(null);
    await persistFullState(config, true);
    await persistStdManpower(stdManpower);
    await persistMixModel(mixModel);
    setSaveMessage('Saved');
    window.setTimeout(() => setSaveMessage(null), 3000);
  }, [config, stdManpower, mixModel, persistFullState, persistStdManpower, persistMixModel]);

  const handleExportExcel = useCallback(
    (horizonDays: 7 | 14 | 30 = 14, scenario: OutlookScenario = 'current') => {
      const outlook = generateMPOutlook(history, config, horizonDays, scenario);
      exportDailyManpowerExcel(
        config,
        result,
        history,
        forecast,
        outlook,
        stdManpower,
        mixModel,
        mixResults,
        leaveTracker
      );
    },
    [config, result, history, forecast, stdManpower, mixModel, mixResults, leaveTracker]
  );

  return (
    <div className="min-h-screen flex haier-slide-canvas text-slate-900 relative">
      {/* Subtle Non-Intrusive Haier IE Technical Support Diagonal Watermark Layer */}
      <div
        className="pointer-events-none fixed inset-0 z-0 overflow-hidden select-none"
        aria-hidden="true"
      >
        <svg className="w-full h-full" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <pattern
              id="ie-tech-watermark"
              width="380"
              height="240"
              patternUnits="userSpaceOnUse"
              patternTransform="rotate(-24)"
            >
              <text
                x="24"
                y="110"
                fill="#005AAA"
                fillOpacity="0.045"
                fontFamily="Outfit, Plus Jakarta Sans, sans-serif"
                fontSize="20"
                fontWeight="700"
                letterSpacing="1.6"
              >
                IE Technical Support
              </text>
              <text
                x="60"
                y="134"
                fill="#0284C7"
                fillOpacity="0.035"
                fontFamily="IBM Plex Mono, monospace"
                fontSize="11"
                fontWeight="500"
                letterSpacing="2"
              >
                HAIER INDUSTRIAL ENGINEERING
              </text>
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#ie-tech-watermark)" />
        </svg>
      </div>

      <div className="relative z-10 flex w-full min-h-screen">
        <Sidebar
          activeTab={activeTab}
          onSelectTab={setActiveTab}
          config={config}
          result={result}
          mobileOpen={mobileMenuOpen}
          onCloseMobile={() => setMobileMenuOpen(false)}
        />

        <div className="flex-1 min-w-0 flex flex-col">
          {/* Haier Royal Blue Top Slide Trim */}
          <div className="h-1 w-full haier-slide-header-bar shrink-0" />

          <TopBar
            activeTab={activeTab}
            onOpenMobileMenu={() => setMobileMenuOpen(true)}
            onSaveToday={handleSaveToday}
            onExportExcel={() => handleExportExcel(14, 'current')}
            isSaving={isSaving}
            autoSaveMode={config.autoSaveMode}
            hasUnsavedChanges={hasUnsavedChanges}
            lastSavedAt={lastSavedAt}
            saveStatusMessage={saveMessage}
          />

          <main className="flex-1 px-4 sm:px-6 lg:px-8 py-6 max-w-[1400px] w-full mx-auto">
            {loadError && (
              <div className="mb-6 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs text-amber-800">
                {loadError}
              </div>
            )}

            {loading ? (
              <div className="space-y-6">
                <div className="h-14 rounded-xl bg-white border border-blue-100 animate-pulse" />
                <div className="h-44 rounded-xl bg-white border border-blue-100 animate-pulse" />
                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
                  {[0, 1, 2, 3].map((i) => (
                    <div
                      key={i}
                      className="h-28 rounded-xl bg-white border border-blue-100 animate-pulse"
                    />
                  ))}
                </div>
                <div className="h-64 rounded-xl bg-white border border-blue-100 animate-pulse" />
              </div>
            ) : (
              <>
                {activeTab === 'dashboard' && (
                  <DashboardView
                    config={config}
                    result={result}
                    history={history}
                    forecast={forecast}
                    onUpdateConfig={handleUpdateConfig}
                    onToggleAutoSave={handleToggleAutoSave}
                    onResetBaseline={handleResetBaseline}
                    onNavigate={(tab) => setActiveTab(tab)}
                  />
                )}
                {activeTab === 'overview' && (
                  <FactoryOverviewView
                    config={config}
                    result={result}
                    history={history}
                    stdManpower={stdManpower}
                    mixModel={mixModel}
                    mixResults={mixResults}
                    onUpdateConfig={handleUpdateConfig}
                    onResetBaseline={handleResetBaseline}
                    onNavigate={(tab) => setActiveTab(tab)}
                  />
                )}
                {activeTab === 'leaveControl' && (
                  <LeaveControlView
                    config={config}
                    result={result}
                    leaveTracker={leaveTracker}
                    onUpdateControl={handleUpdateLeaveControl}
                    onSaveRecord={handleSaveLeaveRecord}
                    onDeleteRecord={handleDeleteLeaveRecord}
                    onSyncAbsenteeismConfig={handleSyncAbsenteeismConfig}
                  />
                )}
                {activeTab === 'outlook' && (
                  <SummaryOutlookView
                    config={config}
                    history={history}
                    onExportWithOutlook={(horizonDays, scenario) =>
                      handleExportExcel(horizonDays, scenario)
                    }
                  />
                )}
                {activeTab === 'simulation' && (
                  <SimulationView
                    config={config}
                    mixData={mixModel}
                    stdManpower={stdManpower}
                    onApplySimulation={(nextConfig) => {
                      setConfig(nextConfig);
                      setHasUnsavedChanges(true);
                      setSaveMessage('Simulation Applied');
                      window.setTimeout(() => setSaveMessage(null), 2500);
                    }}
                  />
                )}
                {activeTab === 'innovation' && (
                  <InnovationView
                    config={config}
                    result={result}
                    stdManpower={stdManpower}
                    onUpdateConfig={handleUpdateConfig}
                  />
                )}
                {activeTab === 'flowchart' && (
                  <LogicFlowchartView
                    config={config}
                    result={result}
                    mixData={mixModel}
                    mixResults={mixResults}
                    history={history}
                    forecast={forecast}
                  />
                )}
                {activeTab === 'mixModel' && (
                  <MixModelView
                    mixData={mixModel}
                    config={config}
                    onUpdateMixData={handleUpdateMixModel}
                    onResetMixData={handleResetMixModel}
                    onExportExcel={() => handleExportExcel(14, 'current')}
                  />
                )}
                {activeTab === 'stdManpower' && (
                  <StdManpowerView
                    stdManpower={stdManpower}
                    onUpdateStdManpower={handleUpdateStdManpower}
                    onResetStdManpower={handleResetStdManpower}
                    onApplyToOnHand={handleApplyStdToOnHand}
                    onExportExcel={() => handleExportExcel(14, 'current')}
                  />
                )}
                {activeTab === 'lines' && (
                  <LineManagementView
                    config={config}
                    result={result}
                    onUpdateConfig={handleUpdateConfig}
                  />
                )}
                {activeTab === 'history' && (
                  <HistoryForecastView
                    config={config}
                    result={result}
                    history={history}
                    forecast={forecast}
                    onAddRecord={handleAddRecord}
                    onDeleteRecord={handleDeleteRecord}
                  />
                )}
                {activeTab === 'standards' && (
                  <StandardsSettingsView
                    config={config}
                    result={result}
                    onUpdateConfig={handleUpdateConfig}
                    onToggleAutoSave={handleToggleAutoSave}
                    onResetBaseline={handleResetBaseline}
                  />
                )}
              </>
            )}
          </main>

          <footer className="px-4 sm:px-6 lg:px-8 py-3 border-t border-blue-100/80 bg-white/75 text-xs text-slate-500 flex flex-wrap items-center justify-between gap-2">
            <span className="font-medium text-[#005AAA]">{t.common.footerCredit}</span>
            <span className="font-mono text-slate-400">{t.common.watermarkText}</span>
          </footer>
        </div>
      </div>
    </div>
  );
}
