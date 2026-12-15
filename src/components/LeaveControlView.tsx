import React, { useMemo, useState } from 'react';
import {
  Activity,
  AlertCircle,
  AlertTriangle,
  Check,
  CheckCircle2,
  ClipboardCheck,
  Plus,
  RefreshCw,
  ShieldAlert,
  ShieldCheck,
  SlidersHorizontal,
  Trash2,
  TrendingDown,
  TrendingUp,
  UserMinus,
  Users,
} from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext';
import {
  FactoryCalculationResult,
  IEConfig,
  LeaveControlConfig,
  LeaveDailyRecord,
  LeaveTrackerData,
} from '../types/manpower';
import {
  analyzeLeaveCompliance,
  LeaveRecordComplianceStatus,
} from '../utils/leaveCalculator';

interface LeaveControlViewProps {
  config: IEConfig;
  result: FactoryCalculationResult;
  leaveTracker: LeaveTrackerData;
  onUpdateControl: (control: LeaveControlConfig) => void;
  onSaveRecord: (record: LeaveDailyRecord) => Promise<void>;
  onDeleteRecord: (id: string) => Promise<void>;
  onSyncAbsenteeismConfig: (lineAPct: number, lineBPct: number) => void;
}

type LogFilter = 'all' | 'over_standard' | 'leave_ucl_breach' | 'compliant';

export const LeaveControlView: React.FC<LeaveControlViewProps> = ({
  config,
  result,
  leaveTracker,
  onUpdateControl,
  onSaveRecord,
  onDeleteRecord,
  onSyncAbsenteeismConfig,
}) => {
  const { t } = useLanguage();
  const lc = t.leaveControl;

  const summary = useMemo(
    () => analyzeLeaveCompliance(leaveTracker, config, result),
    [leaveTracker, config, result]
  );

  const [hoveredComplianceIdx, setHoveredComplianceIdx] = useState<number | null>(null);
  const [hoveredSpcIdx, setHoveredSpcIdx] = useState<number | null>(null);
  const [logFilter, setLogFilter] = useState<LogFilter>('all');
  const [syncDone, setSyncDone] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // What-If Leave Spike & Zero-Excess Cap Simulator state
  const [simLeaveAPct, setSimLeaveAPct] = useState<number>(() =>
    Number((summary.avgLineALeaveRatePct || 3.0).toFixed(1))
  );
  const [simLeaveBPct, setSimLeaveBPct] = useState<number>(() =>
    Number((summary.avgLineBLeaveRatePct || 3.0).toFixed(1))
  );
  const [simReliefPool, setSimReliefPool] = useState<number>(32);

  // Daily Leave & Deployment Form state
  const todayIso = new Date().toISOString().slice(0, 10);
  const [formDate, setFormDate] = useState<string>(todayIso);
  const [formLineARoster, setFormLineARoster] = useState<number>(config.lineA.actualOnHandPerShift);
  const [formLineBRoster, setFormLineBRoster] = useState<number>(config.lineB.actualOnHandPerShift);
  const [formASick, setFormASick] = useState<number>(9);
  const [formAPersonal, setFormAPersonal] = useState<number>(6);
  const [formAAnnual, setFormAAnnual] = useState<number>(5);
  const [formAAwol, setFormAAwol] = useState<number>(2);
  const [formBSick, setFormBSick] = useState<number>(7);
  const [formBPersonal, setFormBPersonal] = useState<number>(4);
  const [formBAnnual, setFormBAnnual] = useState<number>(4);
  const [formBAwol, setFormBAwol] = useState<number>(1);
  const [formADeployed, setFormADeployed] = useState<number>(result.lineA.requiredPerShift);
  const [formBDeployed, setFormBDeployed] = useState<number>(result.lineB.requiredPerShift);
  const [formIeStdA, setFormIeStdA] = useState<number>(result.lineA.requiredPerShift);
  const [formIeStdB, setFormIeStdB] = useState<number>(result.lineB.requiredPerShift);
  const [formNotes, setFormNotes] = useState<string>('');

  const chartSeries = useMemo(
    () => summary.recordsMetrics.slice(-14),
    [summary.recordsMetrics]
  );

  // Chart A scale (Deployed vs Present vs IE Standard Ceiling)
  const mpScale = useMemo(() => {
    if (chartSeries.length === 0) return { min: 1000, max: 1500 };
    const values = chartSeries.flatMap((m) => [
      m.totalDeployed,
      m.totalEffectivePresent,
      m.totalIeStandard,
    ]);
    const rawMin = Math.min(...values);
    const rawMax = Math.max(...values);
    const min = Math.max(0, Math.floor((rawMin - 40) / 50) * 50);
    const max = Math.ceil((rawMax + 40) / 50) * 50;
    return { min, max: Math.max(min + 100, max) };
  }, [chartSeries]);

  // Chart B scale (Leave Rate % SPC)
  const spcMaxPct = useMemo(() => {
    const maxData = chartSeries.reduce(
      (max, m) => Math.max(max, m.totalLeaveRate),
      leaveTracker.control.maxLeaveUclPercent
    );
    return Math.ceil((maxData + 1) * 2) / 2;
  }, [chartSeries, leaveTracker.control.maxLeaveUclPercent]);

  // What-If Simulator calculations
  const simResult = useMemo(() => {
    const rosterA = summary.latest?.record.lineARoster ?? config.lineA.actualOnHandPerShift;
    const rosterB = summary.latest?.record.lineBRoster ?? config.lineB.actualOnHandPerShift;
    const leaveA = Math.round((rosterA * simLeaveAPct) / 100);
    const leaveB = Math.round((rosterB * simLeaveBPct) / 100);
    const presentA = Math.max(0, rosterA - leaveA);
    const presentB = Math.max(0, rosterB - leaveB);
    const totalPresent = presentA + presentB;

    const ieCeilingA = result.lineA.requiredPerShift;
    const ieCeilingB = result.lineB.requiredPerShift;
    const ieCeilingTotal = ieCeilingA + ieCeilingB;

    // Capped deployment never allows adding relief above IE Standard + tolerance
    const uncappedPoolTotal = totalPresent + simReliefPool;
    const cappedDeployTotal = Math.min(ieCeilingTotal, uncappedPoolTotal);
    const excessIfUncapped = uncappedPoolTotal - ieCeilingTotal;
    const netGapAfterRelief = cappedDeployTotal - ieCeilingTotal;

    const excessRisk = excessIfUncapped > leaveTracker.control.overStdTolerancePeople;
    return {
      rosterA,
      rosterB,
      leaveA,
      leaveB,
      presentA,
      presentB,
      totalPresent,
      ieCeilingTotal,
      uncappedPoolTotal,
      cappedDeployTotal,
      excessIfUncapped,
      netGapAfterRelief,
      excessRisk,
    };
  }, [
    summary.latest,
    config.lineA.actualOnHandPerShift,
    config.lineB.actualOnHandPerShift,
    simLeaveAPct,
    simLeaveBPct,
    simReliefPool,
    result.lineA.requiredPerShift,
    result.lineB.requiredPerShift,
    leaveTracker.control.overStdTolerancePeople,
  ]);

  const filteredRecords = useMemo(() => {
    const desc = [...summary.recordsMetrics].reverse();
    if (logFilter === 'all') return desc;
    return desc.filter((m) => m.status === logFilter);
  }, [summary.recordsMetrics, logFilter]);

  const handleSyncBuffer = () => {
    onSyncAbsenteeismConfig(
      summary.recommendedBufferLineAPct,
      summary.recommendedBufferLineBPct
    );
    setSyncDone(true);
    window.setTimeout(() => setSyncDone(false), 2400);
  };

  const handlePrefillTodayStd = () => {
    setFormLineARoster(config.lineA.actualOnHandPerShift);
    setFormLineBRoster(config.lineB.actualOnHandPerShift);
    setFormIeStdA(result.lineA.requiredPerShift);
    setFormIeStdB(result.lineB.requiredPerShift);
    setFormADeployed(result.lineA.requiredPerShift);
    setFormBDeployed(result.lineB.requiredPerShift);
  };

  const handleSubmitRecord = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formDate) return;
    setIsSubmitting(true);
    try {
      await onSaveRecord({
        id: `lv_${formDate}`,
        date: formDate,
        lineARoster: Math.max(0, formLineARoster),
        lineBRoster: Math.max(0, formLineBRoster),
        lineASick: Math.max(0, formASick),
        lineAPersonal: Math.max(0, formAPersonal),
        lineAAnnual: Math.max(0, formAAnnual),
        lineAAwol: Math.max(0, formAAwol),
        lineBSick: Math.max(0, formBSick),
        lineBPersonal: Math.max(0, formBPersonal),
        lineBAnnual: Math.max(0, formBAnnual),
        lineBAwol: Math.max(0, formBAwol),
        lineADeployed: Math.max(0, formADeployed),
        lineBDeployed: Math.max(0, formBDeployed),
        ieStandardA: Math.max(0, formIeStdA),
        ieStandardB: Math.max(0, formIeStdB),
        notes: formNotes.trim() || undefined,
      });
      setFormNotes('');
    } finally {
      setIsSubmitting(false);
    }
  };

  const renderStatus = (status: LeaveRecordComplianceStatus) => {
    if (status === 'over_standard') {
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-red-700 whitespace-nowrap">
          <ShieldAlert className="w-4 h-4 text-red-600 shrink-0" />
          {lc.statusOverStd}
        </span>
      );
    }
    if (status === 'leave_ucl_breach') {
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-700 whitespace-nowrap">
          <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
          {lc.statusLeaveUcl}
        </span>
      );
    }
    if (status === 'under_standard') {
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-700 whitespace-nowrap">
          <AlertCircle className="w-4 h-4 text-amber-600 shrink-0" />
          {lc.statusUnderStd}
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 whitespace-nowrap">
        <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
        {lc.statusCompliant}
      </span>
    );
  };

  const latest = summary.latest;
  const catTotal = Math.max(1, summary.categoryShare.total);

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <section className="haier-slide-header-bar text-white rounded-xl shadow-sm px-6 py-4 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div className="min-w-0">
          <div className="flex items-center gap-2.5">
            <ClipboardCheck className="w-5 h-5 text-sky-200 shrink-0" />
            <h2 className="text-lg sm:text-xl font-display font-bold tracking-tight">
              {lc.headerTitle}
            </h2>
          </div>
          <p className="mt-1 text-xs sm:text-sm text-sky-100/95 max-w-4xl">
            {lc.headerSub}
          </p>
        </div>

        <button
          type="button"
          onClick={handleSyncBuffer}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-white text-[#004586] hover:bg-sky-50 text-xs sm:text-sm font-semibold shadow-sm transition-colors whitespace-nowrap shrink-0"
        >
          {syncDone ? (
            <>
              <Check className="w-4 h-4 text-emerald-600 shrink-0" />
              {lc.syncedConfirm}
            </>
          ) : (
            <>
              <RefreshCw className="w-4 h-4 text-[#005AAA] shrink-0" />
              {lc.syncBufferBtn}
            </>
          )}
        </button>
      </section>

      {/* 5-KPI Executive Control Strip */}
      <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-5 gap-4">
        {/* KPI 1: Avg Leave Rate */}
        <div className="bg-white rounded-xl border border-blue-100 p-4 shadow-sm flex flex-col justify-between">
          <div className="flex items-center justify-between gap-2 text-xs font-semibold text-slate-600">
            <span className="truncate">{lc.kpiLeaveRate}</span>
            <UserMinus className="w-4 h-4 text-[#005AAA] shrink-0" />
          </div>
          <div className="mt-2.5 flex items-baseline gap-2">
            <span
              className={`text-2xl font-display font-bold font-mono tabular-nums ${
                summary.avgLeaveRatePct > leaveTracker.control.maxLeaveUclPercent
                  ? 'text-red-600'
                  : summary.avgLeaveRatePct > leaveTracker.control.targetLeavePercent
                    ? 'text-amber-700'
                    : 'text-[#005AAA]'
              }`}
            >
              {summary.avgLeaveRatePct.toFixed(2)}%
            </span>
            <span
              className={`inline-flex items-center gap-0.5 text-xs font-mono tabular-nums font-semibold ${
                summary.leaveRateSlopePerDay > 0.02
                  ? 'text-red-600'
                  : summary.leaveRateSlopePerDay < -0.02
                    ? 'text-emerald-700'
                    : 'text-slate-500'
              }`}
            >
              {summary.leaveRateSlopePerDay >= 0 ? (
                <TrendingUp className="w-3.5 h-3.5" />
              ) : (
                <TrendingDown className="w-3.5 h-3.5" />
              )}
              {summary.leaveRateDelta7dPct >= 0 ? '+' : ''}
              {summary.leaveRateDelta7dPct.toFixed(2)}%
            </span>
          </div>
          <p className="mt-1.5 text-[11px] font-mono tabular-nums text-slate-500">
            {lc.kpiLeaveSub(
              summary.avgTotalLeavePeople.toFixed(1),
              leaveTracker.control.targetLeavePercent,
              leaveTracker.control.maxLeaveUclPercent
            )}
          </p>
        </div>

        {/* KPI 2: IE Standard Compliance Rate */}
        <div className="bg-white rounded-xl border border-blue-100 p-4 shadow-sm flex flex-col justify-between">
          <div className="flex items-center justify-between gap-2 text-xs font-semibold text-slate-600">
            <span className="truncate">{lc.kpiCompliance}</span>
            <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
          </div>
          <div className="mt-2.5 flex items-baseline gap-2">
            <span
              className={`text-2xl font-display font-bold font-mono tabular-nums ${
                summary.complianceRatePct >= 85
                  ? 'text-emerald-700'
                  : summary.complianceRatePct >= 70
                    ? 'text-amber-700'
                    : 'text-red-600'
              }`}
            >
              {summary.complianceRatePct.toFixed(1)}%
            </span>
            <span className="text-xs font-mono tabular-nums text-slate-500">
              {Math.round(summary.avgDeployedPeople)} / {Math.round(summary.avgIeStandardPeople)}
            </span>
          </div>
          <p className="mt-1.5 text-[11px] font-mono tabular-nums text-slate-500">
            {lc.kpiComplianceSub(summary.overStandardDaysCount, summary.recordsMetrics.length)}
          </p>
        </div>

        {/* KPI 3: Excess Headcount & Labor Cost Impact */}
        <div className="bg-white rounded-xl border border-blue-100 p-4 shadow-sm flex flex-col justify-between">
          <div className="flex items-center justify-between gap-2 text-xs font-semibold text-slate-600">
            <span className="truncate">{lc.kpiExcessImpact}</span>
            <ShieldAlert
              className={`w-4 h-4 shrink-0 ${
                summary.totalExcessManHoursPeriod > 0 ? 'text-red-600' : 'text-emerald-600'
              }`}
            />
          </div>
          <div className="mt-2.5 flex items-baseline gap-2">
            <span
              className={`text-2xl font-display font-bold font-mono tabular-nums ${
                (latest?.totalExcessVsStd ?? 0) > leaveTracker.control.overStdTolerancePeople
                  ? 'text-red-600'
                  : 'text-slate-900'
              }`}
            >
              {(latest?.totalExcessVsStd ?? 0) > 0
                ? `+${latest?.totalExcessVsStd}`
                : latest?.totalExcessVsStd ?? 0}
            </span>
            <span className="text-xs text-slate-500">{t.common.peoplePerShift}</span>
          </div>
          <p className="mt-1.5 text-[11px] font-mono tabular-nums text-slate-500">
            {lc.kpiExcessSub(
              summary.totalExcessManHoursPeriod.toFixed(0),
              Math.round(summary.totalExcessCostPeriodThb).toLocaleString()
            )}
          </p>
        </div>

        {/* KPI 4: Actual Deployed UPPH vs Target */}
        <div className="bg-white rounded-xl border border-blue-100 p-4 shadow-sm flex flex-col justify-between">
          <div className="flex items-center justify-between gap-2 text-xs font-semibold text-slate-600">
            <span className="truncate">{lc.kpiUpphImpact}</span>
            <Activity className="w-4 h-4 text-[#005AAA] shrink-0" />
          </div>
          <div className="mt-2.5 flex items-baseline gap-2">
            <span
              className={`text-2xl font-display font-bold font-mono tabular-nums ${
                summary.upphErosion > 0.005 ? 'text-amber-700' : 'text-emerald-700'
              }`}
            >
              {summary.latestDeployedUpph.toFixed(3)}
            </span>
            <span className="text-xs font-mono tabular-nums text-slate-500">
              / {config.upphTarget.toFixed(2)}
            </span>
          </div>
          <p className="mt-1.5 text-[11px] font-mono tabular-nums text-slate-500">
            {lc.kpiUpphSub(summary.latestDeployedUpph.toFixed(3), config.upphTarget.toFixed(3))}
          </p>
        </div>

        {/* KPI 5: Recommended Absenteeism Buffer */}
        <div className="bg-white rounded-xl border border-blue-100 p-4 shadow-sm flex flex-col justify-between">
          <div className="flex items-center justify-between gap-2 text-xs font-semibold text-slate-600">
            <span className="truncate">{lc.kpiBufferRec}</span>
            <Users className="w-4 h-4 text-[#005AAA] shrink-0" />
          </div>
          <div className="mt-2.5 flex items-baseline gap-2">
            <span className="text-2xl font-display font-bold font-mono tabular-nums text-[#005AAA]">
              {summary.recommendedBufferFactoryPct.toFixed(1)}%
            </span>
            <span className="text-xs font-mono tabular-nums text-slate-500">
              ({Math.ceil((config.lineA.actualOnHandPerShift + config.lineB.actualOnHandPerShift) * (summary.recommendedBufferFactoryPct / 100))}{' '}
              {t.sidebar.people})
            </span>
          </div>
          <p className="mt-1.5 text-[11px] font-mono tabular-nums text-slate-500">
            {lc.kpiBufferSub(
              summary.recommendedBufferLineAPct.toFixed(1),
              summary.recommendedBufferLineBPct.toFixed(1)
            )}
          </p>
        </div>
      </section>

      {/* Dual Expert Engineering Charts */}
      <section className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        {/* Chart A: Deployed MP vs IE Standard Ceiling Trend (7 cols) */}
        <div className="xl:col-span-7 bg-white rounded-xl border border-blue-100 shadow-sm p-5 flex flex-col justify-between">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-100">
            <h3 className="text-sm font-bold text-[#004586]">{lc.chartComplianceTitle}</h3>
            <div className="flex flex-wrap items-center gap-3 text-xs">
              <span className="inline-flex items-center gap-1.5 text-slate-700">
                <span className="w-2.5 h-2.5 rounded-sm bg-[#005AAA]" />
                {lc.chartDeployedLabel}
              </span>
              <span className="inline-flex items-center gap-1.5 text-slate-700">
                <span className="w-2.5 h-2.5 rounded-sm bg-red-500" />
                {lc.chartOverZoneLabel}
              </span>
              <span className="inline-flex items-center gap-1.5 text-slate-700">
                <span className="w-3 h-0.5 bg-teal-600" />
                {lc.chartPresentLabel}
              </span>
              <span className="inline-flex items-center gap-1.5 text-slate-700">
                <span className="w-3 h-0.5 border-t-2 border-dashed border-emerald-600" />
                {lc.chartIeCeilingLabel}
              </span>
            </div>
          </div>

          <div className="mt-4">
            <svg viewBox="0 0 600 245" className="w-full h-60 overflow-visible">
              {/* Grid lines */}
              {[0, 0.25, 0.5, 0.75, 1].map((r, i) => {
                const y = 200 - r * 165;
                const val = Math.round(mpScale.min + r * (mpScale.max - mpScale.min));
                return (
                  <g key={i}>
                    <line
                      x1={48}
                      y1={y}
                      x2={588}
                      y2={y}
                      stroke={r === 0 ? '#CBD5E1' : '#EEF2F6'}
                      strokeWidth={1}
                    />
                    <text
                      x={42}
                      y={y + 4}
                      textAnchor="end"
                      fill="#64748B"
                      fontSize="10"
                      fontFamily="IBM Plex Mono, monospace"
                    >
                      {val}
                    </text>
                  </g>
                );
              })}

              {/* Bars for Deployed MP */}
              {chartSeries.map((m, idx) => {
                const step = 532 / Math.max(1, chartSeries.length);
                const xCenter = 56 + idx * step + step / 2;
                const barW = Math.min(24, step * 0.54);
                const yDep =
                  200 -
                  ((m.totalDeployed - mpScale.min) / (mpScale.max - mpScale.min)) * 165;
                const hDep = Math.max(4, 200 - yDep);
                const isOver =
                  m.totalExcessVsStd > leaveTracker.control.overStdTolerancePeople;
                return (
                  <g
                    key={m.record.id}
                    onMouseEnter={() => setHoveredComplianceIdx(idx)}
                    onMouseLeave={() => setHoveredComplianceIdx(null)}
                    className="cursor-pointer"
                  >
                    {hoveredComplianceIdx === idx && (
                      <rect
                        x={xCenter - step / 2 + 2}
                        y={25}
                        width={step - 4}
                        height={180}
                        rx={4}
                        fill="#F1F5F9"
                      />
                    )}
                    <rect
                      x={xCenter - barW / 2}
                      y={yDep}
                      width={barW}
                      height={hDep}
                      rx={3}
                      fill={isOver ? '#DC2626' : '#005AAA'}
                      fillOpacity={isOver ? 0.85 : 0.82}
                    />
                    {(idx % 2 === 0 || idx === chartSeries.length - 1) && (
                      <text
                        x={xCenter}
                        y={216}
                        textAnchor="middle"
                        fill="#475569"
                        fontSize="9.5"
                        fontFamily="IBM Plex Mono, monospace"
                      >
                        {m.record.date.slice(5)}
                      </text>
                    )}
                  </g>
                );
              })}

              {/* Effective Present Polyline */}
              {chartSeries.length > 1 && (
                <polyline
                  fill="none"
                  stroke="#0D9488"
                  strokeWidth="2.2"
                  points={chartSeries
                    .map((m, idx) => {
                      const step = 532 / Math.max(1, chartSeries.length);
                      const x = 56 + idx * step + step / 2;
                      const y =
                        200 -
                        ((m.totalEffectivePresent - mpScale.min) /
                          (mpScale.max - mpScale.min)) *
                          165;
                      return `${x.toFixed(1)},${y.toFixed(1)}`;
                    })
                    .join(' ')}
                />
              )}

              {/* IE Standard Ceiling Dashed Polyline */}
              {chartSeries.length > 1 && (
                <polyline
                  fill="none"
                  stroke="#059669"
                  strokeWidth="2.5"
                  strokeDasharray="6 4"
                  points={chartSeries
                    .map((m, idx) => {
                      const step = 532 / Math.max(1, chartSeries.length);
                      const x = 56 + idx * step + step / 2;
                      const y =
                        200 -
                        ((m.totalIeStandard - mpScale.min) /
                          (mpScale.max - mpScale.min)) *
                          165;
                      return `${x.toFixed(1)},${y.toFixed(1)}`;
                    })
                    .join(' ')}
                />
              )}
            </svg>

            <div className="mt-2 pt-2 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600 min-h-[24px]">
              {hoveredComplianceIdx !== null && chartSeries[hoveredComplianceIdx] ? (
                <>
                  <span className="font-mono tabular-nums font-semibold text-[#005AAA]">
                    {chartSeries[hoveredComplianceIdx].record.date}
                  </span>
                  <span className="font-mono tabular-nums">
                    Present {chartSeries[hoveredComplianceIdx].totalEffectivePresent} · Deployed{' '}
                    {chartSeries[hoveredComplianceIdx].totalDeployed} · IE Cap{' '}
                    {chartSeries[hoveredComplianceIdx].totalIeStandard} ·{' '}
                    <strong
                      className={
                        chartSeries[hoveredComplianceIdx].totalExcessVsStd >
                        leaveTracker.control.overStdTolerancePeople
                          ? 'text-red-600'
                          : 'text-emerald-700'
                      }
                    >
                      {chartSeries[hoveredComplianceIdx].totalExcessVsStd >= 0
                        ? `+${chartSeries[hoveredComplianceIdx].totalExcessVsStd}`
                        : chartSeries[hoveredComplianceIdx].totalExcessVsStd}{' '}
                      vs STD
                    </strong>
                  </span>
                </>
              ) : (
                <>
                  <span>
                    {chartSeries[0]?.record.date ?? ''} →{' '}
                    {chartSeries[chartSeries.length - 1]?.record.date ?? ''}
                  </span>
                  <span className="font-mono tabular-nums">
                    Avg Deployed {Math.round(summary.avgDeployedPeople)} vs Avg IE STD{' '}
                    {Math.round(summary.avgIeStandardPeople)}
                  </span>
                </>
              )}
            </div>
          </div>
        </div>

        {/* Chart B: Leave Rate SPC Control Chart + Leave Category Mix (5 cols) */}
        <div className="xl:col-span-5 bg-white rounded-xl border border-blue-100 shadow-sm p-5 flex flex-col justify-between space-y-4">
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-100">
              <h3 className="text-sm font-bold text-[#004586]">{lc.chartLeaveSpcTitle}</h3>
              <div className="flex items-center gap-3 text-[11px]">
                <span className="inline-flex items-center gap-1 text-slate-700">
                  <span className="w-3 h-0.5 border-t-2 border-dashed border-emerald-600" />
                  {lc.chartTargetLineLabel}
                </span>
                <span className="inline-flex items-center gap-1 text-red-700">
                  <span className="w-3 h-0.5 border-t-2 border-dashed border-red-600" />
                  {lc.chartUclLineLabel}
                </span>
              </div>
            </div>

            <svg viewBox="0 0 420 165" className="w-full h-40 mt-3 overflow-visible">
              {/* Grid lines */}
              {[0, 0.5, 1].map((r, i) => {
                const y = 135 - r * 110;
                const val = (spcMaxPct * r).toFixed(1);
                return (
                  <g key={i}>
                    <line
                      x1={38}
                      y1={y}
                      x2={410}
                      y2={y}
                      stroke={r === 0 ? '#CBD5E1' : '#EEF2F6'}
                      strokeWidth={1}
                    />
                    <text
                      x={33}
                      y={y + 3}
                      textAnchor="end"
                      fill="#64748B"
                      fontSize="9.5"
                      fontFamily="IBM Plex Mono, monospace"
                    >
                      {val}%
                    </text>
                  </g>
                );
              })}

              {/* Target line */}
              {(() => {
                const yTarget =
                  135 -
                  Math.min(1, leaveTracker.control.targetLeavePercent / spcMaxPct) * 110;
                const yUcl =
                  135 -
                  Math.min(1, leaveTracker.control.maxLeaveUclPercent / spcMaxPct) * 110;
                return (
                  <>
                    <line
                      x1={38}
                      y1={yTarget}
                      x2={410}
                      y2={yTarget}
                      stroke="#16A34A"
                      strokeWidth={1.5}
                      strokeDasharray="4 3"
                    />
                    <line
                      x1={38}
                      y1={yUcl}
                      x2={410}
                      y2={yUcl}
                      stroke="#DC2626"
                      strokeWidth={1.5}
                      strokeDasharray="5 3"
                    />
                  </>
                );
              })()}

              {/* Leave Rate Polyline */}
              {chartSeries.length > 1 && (
                <polyline
                  fill="none"
                  stroke="#005AAA"
                  strokeWidth="2.2"
                  points={chartSeries
                    .map((m, idx) => {
                      const step = 362 / Math.max(1, chartSeries.length - 1);
                      const x = 44 + idx * step;
                      const y = 135 - Math.min(1, m.totalLeaveRate / spcMaxPct) * 110;
                      return `${x.toFixed(1)},${y.toFixed(1)}`;
                    })
                    .join(' ')}
                />
              )}

              {/* Points */}
              {chartSeries.map((m, idx) => {
                const step =
                  chartSeries.length > 1 ? 362 / (chartSeries.length - 1) : 0;
                const x = 44 + idx * step;
                const y = 135 - Math.min(1, m.totalLeaveRate / spcMaxPct) * 110;
                const breach = m.totalLeaveRate > leaveTracker.control.maxLeaveUclPercent;
                return (
                  <g
                    key={m.record.id}
                    onMouseEnter={() => setHoveredSpcIdx(idx)}
                    onMouseLeave={() => setHoveredSpcIdx(null)}
                    className="cursor-pointer"
                  >
                    <circle
                      cx={x}
                      cy={y}
                      r={hoveredSpcIdx === idx ? 5.5 : breach ? 4.2 : 3.2}
                      fill={breach ? '#DC2626' : '#005AAA'}
                      stroke="#FFFFFF"
                      strokeWidth={1.5}
                    />
                  </g>
                );
              })}
            </svg>

            <div className="text-[11px] font-mono tabular-nums text-slate-600 flex items-center justify-between pt-1">
              {hoveredSpcIdx !== null && chartSeries[hoveredSpcIdx] ? (
                <>
                  <span className="font-semibold text-[#005AAA]">
                    {chartSeries[hoveredSpcIdx].record.date}
                  </span>
                  <span>
                    Total {chartSeries[hoveredSpcIdx].totalLeaveRate.toFixed(2)}% (A:{' '}
                    {chartSeries[hoveredSpcIdx].lineALeaveRate.toFixed(1)}% · B:{' '}
                    {chartSeries[hoveredSpcIdx].lineBLeaveRate.toFixed(1)}%)
                  </span>
                </>
              ) : (
                <>
                  <span>
                    OLS Trend:{' '}
                    {summary.leaveRateSlopePerDay >= 0 ? '+' : ''}
                    {summary.leaveRateSlopePerDay.toFixed(3)}%/day
                  </span>
                  <span>UCL Breaches: {summary.uclBreachDaysCount}d</span>
                </>
              )}
            </div>
          </div>

          {/* Cumulative Leave Mix Breakdown Bar */}
          <div className="pt-3 border-t border-slate-100 space-y-2.5">
            <div className="flex items-center justify-between text-xs font-bold text-[#004586]">
              <span>{lc.chartCategoryTitle}</span>
              <span className="font-mono tabular-nums text-slate-600">
                {summary.categoryShare.total.toLocaleString()} {t.sidebar.people}
              </span>
            </div>

            <div className="h-3.5 w-full rounded-md overflow-hidden flex bg-slate-100">
              <div
                style={{ width: `${(summary.categoryShare.sick / catTotal) * 100}%` }}
                className="bg-[#005AAA]"
                title={lc.sickLabel}
              />
              <div
                style={{ width: `${(summary.categoryShare.personal / catTotal) * 100}%` }}
                className="bg-[#0284C7]"
                title={lc.personalLabel}
              />
              <div
                style={{ width: `${(summary.categoryShare.annual / catTotal) * 100}%` }}
                className="bg-[#F97316]"
                title={lc.annualLabel}
              />
              <div
                style={{ width: `${(summary.categoryShare.awol / catTotal) * 100}%` }}
                className="bg-[#DC2626]"
                title={lc.awolLabel}
              />
            </div>

            <div className="grid grid-cols-2 gap-2 text-xs">
              {[
                { label: lc.sickLabel, val: summary.categoryShare.sick, color: '#005AAA' },
                {
                  label: lc.personalLabel,
                  val: summary.categoryShare.personal,
                  color: '#0284C7',
                },
                { label: lc.annualLabel, val: summary.categoryShare.annual, color: '#F97316' },
                { label: lc.awolLabel, val: summary.categoryShare.awol, color: '#DC2626' },
              ].map((item) => (
                <div key={item.label} className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-slate-600 truncate">
                    <span
                      className="w-2.5 h-2.5 rounded-sm shrink-0"
                      style={{ backgroundColor: item.color }}
                    />
                    <span className="truncate">{item.label}</span>
                  </span>
                  <span className="font-mono tabular-nums font-semibold text-slate-800 shrink-0">
                    {((item.val / catTotal) * 100).toFixed(1)}%
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Line A vs Line B Leave & Over-Standard Matrix (Latest Day) */}
      {latest && (
        <section className="bg-white rounded-xl border border-blue-100 shadow-sm overflow-hidden">
          <div className="px-5 py-3.5 bg-[#F7FAFF] border-b border-blue-100 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-sm font-bold text-[#004586]">{lc.matrixTitle}</h3>
              <p className="text-xs text-slate-500">{lc.matrixSub}</p>
            </div>
            <span className="font-mono tabular-nums text-xs font-semibold text-[#005AAA]">
              {latest.record.date}
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-blue-50/70 text-[#004586] border-b border-blue-100 text-xs font-semibold">
                  <th className="py-3 px-4 whitespace-nowrap">{lc.colLine}</th>
                  <th className="py-3 px-3 text-right whitespace-nowrap">{lc.colRoster}</th>
                  <th className="py-3 px-3 text-right whitespace-nowrap">{lc.colLeaveCount}</th>
                  <th className="py-3 px-3 text-right whitespace-nowrap">{lc.colLeavePct}</th>
                  <th className="py-3 px-3 text-right whitespace-nowrap">{lc.colPresent}</th>
                  <th className="py-3 px-3 text-right whitespace-nowrap">{lc.colDeployed}</th>
                  <th className="py-3 px-3 text-right whitespace-nowrap">{lc.colIeCeiling}</th>
                  <th className="py-3 px-3 text-right whitespace-nowrap">{lc.colExcessStd}</th>
                  <th className="py-3 px-3 whitespace-nowrap">{lc.colStatus}</th>
                  <th className="py-3 px-4 whitespace-nowrap">{lc.colIeAction}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {[
                  {
                    name: 'Line A',
                    roster: latest.record.lineARoster,
                    leave: latest.lineALeave,
                    rate: latest.lineALeaveRate,
                    present: latest.effectivePresentA,
                    deployed: latest.record.lineADeployed,
                    ieStd: latest.record.ieStandardA,
                    excess: latest.excessVsStdA,
                  },
                  {
                    name: 'Line B',
                    roster: latest.record.lineBRoster,
                    leave: latest.lineBLeave,
                    rate: latest.lineBLeaveRate,
                    present: latest.effectivePresentB,
                    deployed: latest.record.lineBDeployed,
                    ieStd: latest.record.ieStandardB,
                    excess: latest.excessVsStdB,
                  },
                ].map((row) => {
                  const tol = leaveTracker.control.overStdTolerancePeople;
                  const rowStatus: LeaveRecordComplianceStatus =
                    row.excess > tol
                      ? 'over_standard'
                      : row.rate > leaveTracker.control.maxLeaveUclPercent
                        ? 'leave_ucl_breach'
                        : row.deployed < row.ieStd - tol
                          ? 'under_standard'
                          : 'compliant';

                  const advice =
                    row.excess > tol
                      ? lc.actionHoldOver(row.excess)
                      : row.present < row.ieStd
                        ? lc.actionCoverLeave(row.ieStd - row.present)
                        : lc.actionOptimal;

                  return (
                    <tr key={row.name} className="hover:bg-blue-50/30">
                      <td className="py-3.5 px-4 font-bold text-[#004586] whitespace-nowrap">
                        {row.name}
                      </td>
                      <td className="py-3.5 px-3 text-right font-mono tabular-nums text-slate-800">
                        {row.roster.toLocaleString()}
                      </td>
                      <td className="py-3.5 px-3 text-right font-mono tabular-nums text-amber-700 font-semibold">
                        {row.leave}
                      </td>
                      <td className="py-3.5 px-3 text-right font-mono tabular-nums font-semibold text-slate-900">
                        {row.rate.toFixed(2)}%
                      </td>
                      <td className="py-3.5 px-3 text-right font-mono tabular-nums text-teal-700 font-semibold">
                        {row.present.toLocaleString()}
                      </td>
                      <td className="py-3.5 px-3 text-right font-mono tabular-nums font-bold text-[#005AAA]">
                        {row.deployed.toLocaleString()}
                      </td>
                      <td className="py-3.5 px-3 text-right font-mono tabular-nums font-semibold text-emerald-700">
                        {row.ieStd.toLocaleString()}
                      </td>
                      <td
                        className={`py-3.5 px-3 text-right font-mono tabular-nums font-bold ${
                          row.excess > tol
                            ? 'text-red-600'
                            : row.excess < -tol
                              ? 'text-amber-700'
                              : 'text-emerald-700'
                        }`}
                      >
                        {row.excess > 0 ? `+${row.excess}` : row.excess}
                      </td>
                      <td className="py-3.5 px-3">{renderStatus(rowStatus)}</td>
                      <td className="py-3.5 px-4 text-xs text-slate-600">{advice}</td>
                    </tr>
                  );
                })}

                <tr className="bg-[#F7FAFF] font-bold border-t-2 border-blue-200">
                  <td className="py-3.5 px-4 text-slate-900 whitespace-nowrap">
                    Factory Total
                  </td>
                  <td className="py-3.5 px-3 text-right font-mono tabular-nums text-slate-900">
                    {latest.totalRoster.toLocaleString()}
                  </td>
                  <td className="py-3.5 px-3 text-right font-mono tabular-nums text-amber-700">
                    {latest.totalLeave}
                  </td>
                  <td className="py-3.5 px-3 text-right font-mono tabular-nums text-slate-900">
                    {latest.totalLeaveRate.toFixed(2)}%
                  </td>
                  <td className="py-3.5 px-3 text-right font-mono tabular-nums text-teal-700">
                    {latest.totalEffectivePresent.toLocaleString()}
                  </td>
                  <td className="py-3.5 px-3 text-right font-mono tabular-nums text-[#005AAA]">
                    {latest.totalDeployed.toLocaleString()}
                  </td>
                  <td className="py-3.5 px-3 text-right font-mono tabular-nums text-emerald-700">
                    {latest.totalIeStandard.toLocaleString()}
                  </td>
                  <td
                    className={`py-3.5 px-3 text-right font-mono tabular-nums ${
                      latest.totalExcessVsStd > leaveTracker.control.overStdTolerancePeople
                        ? 'text-red-600'
                        : 'text-emerald-700'
                    }`}
                  >
                    {latest.totalExcessVsStd > 0
                      ? `+${latest.totalExcessVsStd}`
                      : latest.totalExcessVsStd}
                  </td>
                  <td className="py-3.5 px-3">{renderStatus(latest.status)}</td>
                  <td className="py-3.5 px-4 text-xs font-medium text-slate-700">
                    {latest.totalExcessVsStd > leaveTracker.control.overStdTolerancePeople
                      ? lc.actionHoldOver(latest.totalExcessVsStd)
                      : latest.totalEffectivePresent < latest.totalIeStandard
                        ? lc.actionCoverLeave(
                            latest.totalIeStandard - latest.totalEffectivePresent
                          )
                        : lc.actionOptimal}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* What-If Leave Spike Simulator & IE Control Limits */}
      <section className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        {/* What-If Leave Spike & Zero-Excess Simulator (7 cols) */}
        <div className="xl:col-span-7 bg-white rounded-xl border border-blue-100 shadow-sm p-5 space-y-4">
          <div className="flex items-start justify-between gap-3 pb-3 border-b border-slate-100">
            <div>
              <h3 className="text-sm font-bold text-[#004586]">{lc.simTitle}</h3>
              <p className="text-xs text-slate-500 mt-0.5">{lc.simSub}</p>
            </div>
            <SlidersHorizontal className="w-4 h-4 text-[#005AAA] shrink-0 mt-0.5" />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <div className="flex justify-between text-xs font-medium text-slate-700 mb-1.5">
                <span>{lc.simLeaveALabel}</span>
                <span className="font-mono tabular-nums font-bold text-[#005AAA]">
                  {simLeaveAPct.toFixed(1)}% ({simResult.leaveA})
                </span>
              </div>
              <input
                type="range"
                min={0}
                max={12}
                step={0.5}
                value={simLeaveAPct}
                onChange={(e) => setSimLeaveAPct(Number(e.target.value))}
                className="w-full accent-[#005AAA]"
              />
            </div>

            <div>
              <div className="flex justify-between text-xs font-medium text-slate-700 mb-1.5">
                <span>{lc.simLeaveBLabel}</span>
                <span className="font-mono tabular-nums font-bold text-[#005AAA]">
                  {simLeaveBPct.toFixed(1)}% ({simResult.leaveB})
                </span>
              </div>
              <input
                type="range"
                min={0}
                max={12}
                step={0.5}
                value={simLeaveBPct}
                onChange={(e) => setSimLeaveBPct(Number(e.target.value))}
                className="w-full accent-[#005AAA]"
              />
            </div>

            <div>
              <div className="flex justify-between text-xs font-medium text-slate-700 mb-1.5">
                <span>{lc.simReliefPoolLabel}</span>
                <span className="font-mono tabular-nums font-bold text-orange-600">
                  {simReliefPool} {t.sidebar.people}
                </span>
              </div>
              <input
                type="range"
                min={0}
                max={100}
                step={2}
                value={simReliefPool}
                onChange={(e) => setSimReliefPool(Number(e.target.value))}
                className="w-full accent-orange-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-3 border-t border-slate-100">
            <div>
              <div className="text-xs text-slate-500">{lc.simEffectivePresent}</div>
              <div className="mt-1 font-mono tabular-nums text-xl font-bold text-teal-700">
                {simResult.totalPresent.toLocaleString()}{' '}
                <span className="text-xs font-normal text-slate-500">
                  {t.common.peoplePerShift}
                </span>
              </div>
            </div>
            <div>
              <div className="text-xs text-slate-500">{lc.simPlannedDeploy}</div>
              <div className="mt-1 font-mono tabular-nums text-xl font-bold text-[#005AAA]">
                {simResult.cappedDeployTotal.toLocaleString()}{' '}
                <span className="text-xs font-normal text-slate-500">
                  (raw {simResult.uncappedPoolTotal.toLocaleString()})
                </span>
              </div>
            </div>
            <div>
              <div className="text-xs text-slate-500">{lc.simIeCeiling}</div>
              <div className="mt-1 font-mono tabular-nums text-xl font-bold text-emerald-700">
                {simResult.ieCeilingTotal.toLocaleString()}{' '}
                <span className="text-xs font-normal text-slate-500">
                  {t.common.peoplePerShift}
                </span>
              </div>
            </div>
          </div>

          <div
            className={`px-3.5 py-2.5 rounded-lg text-xs font-semibold flex items-center gap-2 ${
              simResult.excessRisk
                ? 'bg-red-50 text-red-700 border border-red-200'
                : 'bg-emerald-50 text-emerald-800 border border-emerald-200'
            }`}
          >
            {simResult.excessRisk ? (
              <>
                <ShieldAlert className="w-4 h-4 shrink-0" />
                <span>
                  {lc.simOverStdRisk} (+{simResult.excessIfUncapped} {t.common.peoplePerShift})
                </span>
              </>
            ) : (
              <>
                <ShieldCheck className="w-4 h-4 shrink-0" />
                <span>
                  {lc.simSafeCompliant} (Gap: {simResult.netGapAfterRelief})
                </span>
              </>
            )}
          </div>
        </div>

        {/* IE Control Thresholds Panel (5 cols) */}
        <div className="xl:col-span-5 bg-white rounded-xl border border-blue-100 shadow-sm p-5 space-y-4">
          <div className="pb-3 border-b border-slate-100">
            <h3 className="text-sm font-bold text-[#004586]">{lc.thresholdsTitle}</h3>
          </div>

          <div className="grid grid-cols-2 gap-3.5">
            <div>
              <label
                htmlFor="lc-target-pct"
                className="block text-xs font-medium text-slate-600 mb-1"
              >
                {lc.targetLeaveInput}
              </label>
              <input
                id="lc-target-pct"
                type="number"
                step={0.1}
                min={0}
                max={20}
                value={leaveTracker.control.targetLeavePercent}
                onChange={(e) =>
                  onUpdateControl({
                    ...leaveTracker.control,
                    targetLeavePercent: Math.max(0, Number(e.target.value) || 0),
                  })
                }
                className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm font-mono tabular-nums font-bold text-slate-900 focus:outline-none focus:border-[#005AAA]"
              />
            </div>

            <div>
              <label
                htmlFor="lc-ucl-pct"
                className="block text-xs font-medium text-slate-600 mb-1"
              >
                {lc.uclLeaveInput}
              </label>
              <input
                id="lc-ucl-pct"
                type="number"
                step={0.1}
                min={0.5}
                max={30}
                value={leaveTracker.control.maxLeaveUclPercent}
                onChange={(e) =>
                  onUpdateControl({
                    ...leaveTracker.control,
                    maxLeaveUclPercent: Math.max(0.5, Number(e.target.value) || 4.5),
                  })
                }
                className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm font-mono tabular-nums font-bold text-slate-900 focus:outline-none focus:border-[#005AAA]"
              />
            </div>

            <div>
              <label
                htmlFor="lc-tol-ppl"
                className="block text-xs font-medium text-slate-600 mb-1"
              >
                {lc.tolerancePeopleInput}
              </label>
              <input
                id="lc-tol-ppl"
                type="number"
                step={1}
                min={0}
                max={100}
                value={leaveTracker.control.overStdTolerancePeople}
                onChange={(e) =>
                  onUpdateControl({
                    ...leaveTracker.control,
                    overStdTolerancePeople: Math.max(0, Math.round(Number(e.target.value) || 0)),
                  })
                }
                className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm font-mono tabular-nums font-bold text-slate-900 focus:outline-none focus:border-[#005AAA]"
              />
            </div>

            <div>
              <label
                htmlFor="lc-labor-cost"
                className="block text-xs font-medium text-slate-600 mb-1"
              >
                {lc.laborCostInput}
              </label>
              <input
                id="lc-labor-cost"
                type="number"
                step={5}
                min={0}
                max={1000}
                value={leaveTracker.control.laborCostPerHourThb}
                onChange={(e) =>
                  onUpdateControl({
                    ...leaveTracker.control,
                    laborCostPerHourThb: Math.max(0, Number(e.target.value) || 0),
                  })
                }
                className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm font-mono tabular-nums font-bold text-slate-900 focus:outline-none focus:border-[#005AAA]"
              />
            </div>
          </div>

          <div className="pt-2 border-t border-slate-100 text-xs text-slate-600 flex items-center justify-between font-mono tabular-nums">
            <span>Excess Trend Slope</span>
            <strong
              className={
                summary.excessPeopleSlopePerDay > 0.2
                  ? 'text-red-600'
                  : 'text-emerald-700'
              }
            >
              {summary.excessPeopleSlopePerDay >= 0 ? '+' : ''}
              {summary.excessPeopleSlopePerDay.toFixed(2)} ppl/day
            </strong>
          </div>
        </div>
      </section>

      {/* Log Daily Entry Form */}
      <section className="bg-white rounded-xl border border-blue-100 shadow-sm p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-100">
          <h3 className="text-sm font-bold text-[#004586]">{lc.logFormTitle}</h3>
          <button
            type="button"
            onClick={handlePrefillTodayStd}
            className="px-3 py-1.5 rounded-lg border border-blue-200 bg-[#F7FAFF] hover:bg-blue-50 text-[#005AAA] text-xs font-semibold transition-colors whitespace-nowrap shrink-0"
          >
            {lc.prefillTodayStd}
          </button>
        </div>

        <form onSubmit={handleSubmitRecord} className="space-y-4">
          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3">
            <div>
              <label className="block text-[11px] font-medium text-slate-600 mb-1">
                {lc.logDate}
              </label>
              <input
                type="date"
                value={formDate}
                onChange={(e) => setFormDate(e.target.value)}
                required
                className="w-full px-2.5 py-2 rounded-lg border border-slate-200 text-xs font-mono text-slate-900"
              />
            </div>
            <div>
              <label className="block text-[11px] font-medium text-slate-600 mb-1">
                {lc.logLineARoster}
              </label>
              <input
                type="number"
                min={0}
                value={formLineARoster}
                onChange={(e) => setFormLineARoster(Number(e.target.value) || 0)}
                className="w-full px-2.5 py-2 rounded-lg border border-slate-200 text-xs font-mono tabular-nums font-bold"
              />
            </div>
            <div>
              <label className="block text-[11px] font-medium text-slate-600 mb-1">
                {lc.logLineBRoster}
              </label>
              <input
                type="number"
                min={0}
                value={formLineBRoster}
                onChange={(e) => setFormLineBRoster(Number(e.target.value) || 0)}
                className="w-full px-2.5 py-2 rounded-lg border border-slate-200 text-xs font-mono tabular-nums font-bold"
              />
            </div>
            <div>
              <label className="block text-[11px] font-medium text-slate-600 mb-1">
                {lc.logLineADeployed}
              </label>
              <input
                type="number"
                min={0}
                value={formADeployed}
                onChange={(e) => setFormADeployed(Number(e.target.value) || 0)}
                className="w-full px-2.5 py-2 rounded-lg border border-blue-200 text-xs font-mono tabular-nums font-bold text-[#005AAA]"
              />
            </div>
            <div>
              <label className="block text-[11px] font-medium text-slate-600 mb-1">
                {lc.logLineBDeployed}
              </label>
              <input
                type="number"
                min={0}
                value={formBDeployed}
                onChange={(e) => setFormBDeployed(Number(e.target.value) || 0)}
                className="w-full px-2.5 py-2 rounded-lg border border-blue-200 text-xs font-mono tabular-nums font-bold text-[#005AAA]"
              />
            </div>
            <div>
              <label className="block text-[11px] font-medium text-slate-600 mb-1">
                {lc.logIeStdA}
              </label>
              <input
                type="number"
                min={0}
                value={formIeStdA}
                onChange={(e) => setFormIeStdA(Number(e.target.value) || 0)}
                className="w-full px-2.5 py-2 rounded-lg border border-emerald-200 text-xs font-mono tabular-nums font-bold text-emerald-700"
              />
            </div>
            <div>
              <label className="block text-[11px] font-medium text-slate-600 mb-1">
                {lc.logIeStdB}
              </label>
              <input
                type="number"
                min={0}
                value={formIeStdB}
                onChange={(e) => setFormIeStdB(Number(e.target.value) || 0)}
                className="w-full px-2.5 py-2 rounded-lg border border-emerald-200 text-xs font-mono tabular-nums font-bold text-emerald-700"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3">
            {[
              { label: `A · ${lc.sickLabel}`, val: formASick, set: setFormASick },
              { label: `A · ${lc.personalLabel}`, val: formAPersonal, set: setFormAPersonal },
              { label: `A · ${lc.annualLabel}`, val: formAAnnual, set: setFormAAnnual },
              { label: `A · ${lc.awolLabel}`, val: formAAwol, set: setFormAAwol },
              { label: `B · ${lc.sickLabel}`, val: formBSick, set: setFormBSick },
              { label: `B · ${lc.personalLabel}`, val: formBPersonal, set: setFormBPersonal },
              { label: `B · ${lc.annualLabel}`, val: formBAnnual, set: setFormBAnnual },
              { label: `B · ${lc.awolLabel}`, val: formBAwol, set: setFormBAwol },
            ].map((field) => (
              <div key={field.label}>
                <label className="block text-[11px] font-medium text-slate-500 mb-1 truncate">
                  {field.label}
                </label>
                <input
                  type="number"
                  min={0}
                  value={field.val}
                  onChange={(e) => field.set(Number(e.target.value) || 0)}
                  className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs font-mono tabular-nums font-semibold text-slate-800"
                />
              </div>
            ))}
          </div>

          <div className="flex flex-col sm:flex-row gap-3">
            <input
              type="text"
              value={formNotes}
              onChange={(e) => setFormNotes(e.target.value)}
              placeholder={lc.logNotes}
              className="flex-1 px-3 py-2 rounded-lg border border-slate-200 text-xs text-slate-800"
            />
            <button
              type="submit"
              disabled={isSubmitting}
              className="inline-flex items-center justify-center gap-2 px-5 py-2 rounded-lg bg-[#005AAA] hover:bg-[#004586] text-white text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap shrink-0 disabled:opacity-50"
            >
              <Plus className="w-4 h-4 shrink-0" />
              {lc.saveEntryBtn}
            </button>
          </div>
        </form>
      </section>

      {/* Historical Leave & Compliance Ledger */}
      <section className="bg-white rounded-xl border border-blue-100 shadow-sm overflow-hidden">
        <div className="px-5 py-3.5 bg-[#F7FAFF] border-b border-blue-100 flex flex-wrap items-center justify-between gap-3">
          <h3 className="text-sm font-bold text-[#004586]">{lc.tableTitle}</h3>

          <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-lg">
            {(
              [
                { id: 'all', label: lc.filterAll },
                { id: 'over_standard', label: lc.filterOverStd },
                { id: 'leave_ucl_breach', label: lc.filterUclBreach },
                { id: 'compliant', label: lc.filterCompliant },
              ] as const
            ).map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setLogFilter(f.id)}
                className={`px-3 py-1 rounded-md text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                  logFilter === f.id
                    ? 'bg-[#005AAA] text-white'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-blue-50/70 text-[#004586] border-b border-blue-100 text-xs font-semibold">
                <th className="py-3 px-4 whitespace-nowrap">{lc.colDate}</th>
                <th className="py-3 px-3 text-right whitespace-nowrap">{lc.colRoster}</th>
                <th className="py-3 px-3 text-right whitespace-nowrap">{lc.colLeaveCount}</th>
                <th className="py-3 px-3 whitespace-nowrap">{lc.colLeaveBreakdown}</th>
                <th className="py-3 px-3 text-right whitespace-nowrap">{lc.colLeavePct}</th>
                <th className="py-3 px-3 text-right whitespace-nowrap">{lc.colPresent}</th>
                <th className="py-3 px-3 text-right whitespace-nowrap">{lc.colDeployed}</th>
                <th className="py-3 px-3 text-right whitespace-nowrap">{lc.colIeCeiling}</th>
                <th className="py-3 px-3 text-right whitespace-nowrap">{lc.colExcessStd}</th>
                <th className="py-3 px-3 whitespace-nowrap">{lc.colStatus}</th>
                <th className="py-3 px-4 text-right whitespace-nowrap">{lc.colActions}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs sm:text-sm">
              {filteredRecords.length === 0 ? (
                <tr>
                  <td colSpan={11} className="py-8 text-center text-slate-500">
                    {lc.emptyLog}
                  </td>
                </tr>
              ) : (
                filteredRecords.map((m) => (
                  <tr key={m.record.id} className="hover:bg-blue-50/30">
                    <td className="py-3 px-4 font-mono tabular-nums font-semibold text-slate-900 whitespace-nowrap">
                      {m.record.date}
                    </td>
                    <td className="py-3 px-3 text-right font-mono tabular-nums text-slate-700">
                      {m.totalRoster.toLocaleString()}
                    </td>
                    <td className="py-3 px-3 text-right font-mono tabular-nums font-semibold text-amber-700">
                      {m.totalLeave}
                    </td>
                    <td className="py-3 px-3 font-mono tabular-nums text-xs text-slate-600 whitespace-nowrap">
                      {m.totalSick} / {m.totalPersonal} / {m.totalAnnual} / {m.totalAwol}
                    </td>
                    <td
                      className={`py-3 px-3 text-right font-mono tabular-nums font-bold ${
                        m.totalLeaveRate > leaveTracker.control.maxLeaveUclPercent
                          ? 'text-red-600'
                          : 'text-slate-800'
                      }`}
                    >
                      {m.totalLeaveRate.toFixed(2)}%
                    </td>
                    <td className="py-3 px-3 text-right font-mono tabular-nums text-teal-700 font-semibold">
                      {m.totalEffectivePresent.toLocaleString()}
                    </td>
                    <td className="py-3 px-3 text-right font-mono tabular-nums font-bold text-[#005AAA]">
                      {m.totalDeployed.toLocaleString()}
                    </td>
                    <td className="py-3 px-3 text-right font-mono tabular-nums text-emerald-700 font-semibold">
                      {m.totalIeStandard.toLocaleString()}
                    </td>
                    <td
                      className={`py-3 px-3 text-right font-mono tabular-nums font-bold ${
                        m.totalExcessVsStd > leaveTracker.control.overStdTolerancePeople
                          ? 'text-red-600'
                          : m.totalExcessVsStd < -leaveTracker.control.overStdTolerancePeople
                            ? 'text-amber-700'
                            : 'text-emerald-700'
                      }`}
                    >
                      {m.totalExcessVsStd > 0 ? `+${m.totalExcessVsStd}` : m.totalExcessVsStd}
                    </td>
                    <td className="py-3 px-3">{renderStatus(m.status)}</td>
                    <td className="py-3 px-4 text-right">
                      <button
                        type="button"
                        onClick={() => onDeleteRecord(m.record.id)}
                        className="p-1.5 rounded-md text-slate-400 hover:text-red-600 hover:bg-red-50 transition-colors"
                        aria-label={t.common.delete}
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
};
