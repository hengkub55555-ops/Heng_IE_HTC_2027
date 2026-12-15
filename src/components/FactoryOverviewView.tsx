import React, { useMemo, useState } from 'react';
import {
  Activity,
  AlertCircle,
  AlertTriangle,
  ArrowRight,
  BarChart3,
  Calculator,
  Check,
  CheckCircle2,
  PieChart as PieChartIcon,
  RotateCcw,
  Scale,
  TrendingUp,
  Users,
} from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext';
import {
  AllocationMode,
  FactoryCalculationResult,
  HistoricalRecord,
  IEConfig,
  MixModelData,
  MixWeekCombinedResult,
  StdManpowerData,
} from '../types/manpower';
import { generateMPOutlook } from '../utils/ieCalculator';
import { ActiveTab } from './Sidebar';

interface FactoryOverviewViewProps {
  config: IEConfig;
  result: FactoryCalculationResult;
  history: HistoricalRecord[];
  stdManpower: StdManpowerData;
  mixModel: MixModelData;
  mixResults: MixWeekCombinedResult[];
  onUpdateConfig: (updater: (prev: IEConfig) => IEConfig) => void;
  onResetBaseline: () => void;
  onNavigate: (tab: ActiveTab) => void;
}

const VOLUME_PRESETS = [5000, 6000, 6500, 7200];
const BUFFER_PRESETS = [0, 3, 5, 8, 10];

const MIX_PALETTE = [
  '#005AAA',
  '#F97316',
  '#0284C7',
  '#0D9488',
  '#6366F1',
  '#EAB308',
  '#64748B',
];

function polarToCartesian(cx: number, cy: number, r: number, angleDeg: number) {
  const rad = ((angleDeg - 90) * Math.PI) / 180;
  return {
    x: cx + r * Math.cos(rad),
    y: cy + r * Math.sin(rad),
  };
}

function describeDonutArc(
  cx: number,
  cy: number,
  outerR: number,
  innerR: number,
  startAngle: number,
  endAngle: number
): string {
  const clampedEnd = Math.min(endAngle, startAngle + 359.99);
  const outerStart = polarToCartesian(cx, cy, outerR, startAngle);
  const outerEnd = polarToCartesian(cx, cy, outerR, clampedEnd);
  const innerEnd = polarToCartesian(cx, cy, innerR, clampedEnd);
  const innerStart = polarToCartesian(cx, cy, innerR, startAngle);
  const largeArcFlag = clampedEnd - startAngle > 180 ? 1 : 0;

  return [
    `M ${outerStart.x.toFixed(2)} ${outerStart.y.toFixed(2)}`,
    `A ${outerR} ${outerR} 0 ${largeArcFlag} 1 ${outerEnd.x.toFixed(2)} ${outerEnd.y.toFixed(2)}`,
    `L ${innerEnd.x.toFixed(2)} ${innerEnd.y.toFixed(2)}`,
    `A ${innerR} ${innerR} 0 ${largeArcFlag} 0 ${innerStart.x.toFixed(2)} ${innerStart.y.toFixed(2)}`,
    'Z',
  ].join(' ');
}

export const FactoryOverviewView: React.FC<FactoryOverviewViewProps> = ({
  config,
  result,
  history,
  stdManpower,
  mixModel,
  mixResults,
  onUpdateConfig,
  onResetBaseline,
  onNavigate,
}) => {
  const { t } = useLanguage();
  const ov = t.overview;

  const [mixChartMode, setMixChartMode] = useState<'lines' | 'models'>('lines');
  const [hoveredDayIdx, setHoveredDayIdx] = useState<number | null>(null);
  const [hoveredSliceIdx, setHoveredSliceIdx] = useState<number | null>(null);
  const [syncPulse, setSyncPulse] = useState(false);

  // Live 5-day outlook trend for Manpower Trend grouped bar chart
  const trendDays = useMemo(() => {
    const outlook = generateMPOutlook(history, config, 7, 'current');
    return outlook.days.slice(0, 5);
  }, [history, config]);

  // STD Manpower RF A+B reference per shift (Shift-A total represents 1 shift headcount)
  const stdShiftARef = useMemo(() => {
    const sumShiftA = (rows: StdManpowerData['lineA']) =>
      rows
        .filter((r) => r.shift === 'Shift-A')
        .reduce((acc, r) => acc + Math.max(0, r.newStd), 0);
    return {
      lineA: sumShiftA(stdManpower.lineA),
      lineB: sumShiftA(stdManpower.lineB),
      total: sumShiftA(stdManpower.lineA) + sumShiftA(stdManpower.lineB),
    };
  }, [stdManpower]);

  // Live Mix-Model W1 breakdown for alignment & Donut toggle
  const w1Mix = mixResults[0];
  const w1ModelSlices = useMemo(() => {
    const blockModels = mixModel.block1.models;
    const totalW1 = blockModels.reduce((sum, m) => sum + Math.max(0, m.w1), 0);
    if (totalW1 <= 0) return [];
    return blockModels
      .filter((m) => m.w1 > 0)
      .map((m, idx) => ({
        label: m.modelName,
        value: m.w1,
        pct: (m.w1 / totalW1) * 100,
        color: MIX_PALETTE[idx % MIX_PALETTE.length],
      }));
  }, [mixModel]);

  const totalPlan = Math.max(1, result.lineA.allocatedPlan + result.lineB.allocatedPlan);
  const shareAPct = (result.lineA.allocatedPlan / totalPlan) * 100;
  const shareBPct = 100 - shareAPct;

  const activeDonutSlices = useMemo(() => {
    if (mixChartMode === 'lines') {
      return [
        {
          label: ov.lineARow,
          value: result.lineA.allocatedPlan,
          pct: shareAPct,
          color: '#005AAA',
        },
        {
          label: ov.lineBRow,
          value: result.lineB.allocatedPlan,
          pct: shareBPct,
          color: '#F97316',
        },
      ];
    }
    return w1ModelSlices;
  }, [mixChartMode, ov.lineARow, ov.lineBRow, result.lineA.allocatedPlan, result.lineB.allocatedPlan, shareAPct, shareBPct, w1ModelSlices]);

  // Combined buffer detection
  const bufferA = (config.lineA.spareBufferPercent ?? 0) + (config.lineA.absenteeismPercent ?? 0);
  const bufferB = (config.lineB.spareBufferPercent ?? 0) + (config.lineB.absenteeismPercent ?? 0);
  const buffersMatch = Math.abs(bufferA - bufferB) < 0.05;
  const displayBufferPct = Number(((bufferA + bufferB) / 2).toFixed(1));

  // Weighted average Break-Even Eff across factory on-hand
  const avgEffWeighted = useMemo(() => {
    const capSum = result.lineA.nominalUph + result.lineB.nominalUph;
    if (capSum <= 0) return 100;
    return (
      (result.lineA.nominalUph * result.lineA.efficiency +
        result.lineB.nominalUph * result.lineB.efficiency) /
      capSum
    );
  }, [result.lineA, result.lineB]);

  const factoryBreakEvenEff = useMemo(() => {
    if (config.productionPlan <= 0 || result.totalActualOnHandPerShift <= 0) return 0;
    const avgTargetUpph =
      (result.lineA.lineUpphTarget * Math.max(1, result.lineA.allocatedPlan) +
        result.lineB.lineUpphTarget * Math.max(1, result.lineB.allocatedPlan)) /
      Math.max(1, result.lineA.allocatedPlan + result.lineB.allocatedPlan);
    const avgBufferMult = 1 + displayBufferPct / 100;
    return (
      (config.productionPlan * avgBufferMult * 100) /
      (result.totalActualOnHandPerShift * avgTargetUpph * result.totalProductionHours)
    );
  }, [config.productionPlan, displayBufferPct, result]);

  // Utilization Gauge SVG Geometry (semi-circle / 240° sweep)
  const utilCapped = Math.min(120, Math.max(0, result.overallUtilizationPercent));
  const utilFraction = Math.min(1, utilCapped / 100);
  const gaugeRadius = 30;
  const gaugeCircumference = Math.PI * gaugeRadius; // half-circle
  const gaugeStrokeDash = utilFraction * gaugeCircumference;
  const gaugeColor =
    result.overallUtilizationPercent >= 100
      ? '#DC2626'
      : result.overallUtilizationPercent >= config.capacityWarningPercent
        ? '#D97706'
        : '#005AAA';

  // Bar Chart Scale for Manpower Trend
  const trendMaxMp = useMemo(() => {
    const peak = trendDays.reduce(
      (max, d) => Math.max(max, d.totalRequiredPerShift, d.availablePerShift),
      100
    );
    return Math.ceil((peak * 1.16) / 100) * 100;
  }, [trendDays]);

  const handleSetAllocationMode = (mode: AllocationMode) => {
    onUpdateConfig((prev) => ({ ...prev, allocationMode: mode }));
  };

  const handleSetUniformBuffer = (pct: number) => {
    const clamped = Math.max(0, Math.min(40, pct));
    onUpdateConfig((prev) => ({
      ...prev,
      lineA: { ...prev.lineA, spareBufferPercent: clamped, absenteeismPercent: 0 },
      lineB: { ...prev.lineB, spareBufferPercent: clamped, absenteeismPercent: 0 },
    }));
  };

  const handleTriggerCalculate = () => {
    onUpdateConfig((prev) => ({ ...prev }));
    setSyncPulse(true);
    window.setTimeout(() => setSyncPulse(false), 1800);
  };

  const renderLineStatus = (
    status: 'optimal' | 'warning' | 'shortage' | 'overload'
  ) => {
    if (status === 'overload') {
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-red-700 whitespace-nowrap">
          <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
          {ov.statusOverload}
        </span>
      );
    }
    if (status === 'shortage') {
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-red-700 whitespace-nowrap">
          <AlertTriangle className="w-4 h-4 text-red-600 shrink-0" />
          {ov.statusShortage}
        </span>
      );
    }
    if (status === 'warning') {
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-700 whitespace-nowrap">
          <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
          {ov.statusWarning}
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 whitespace-nowrap">
        <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
        {ov.statusOk}
      </span>
    );
  };

  const factoryStatus: 'optimal' | 'warning' | 'shortage' | 'overload' =
    result.lineA.status === 'overload' || result.lineB.status === 'overload'
      ? 'overload'
      : result.isShortageAlert
        ? 'shortage'
        : result.isCapacityAlert || result.totalVariancePerShift < 0
          ? 'warning'
          : 'optimal';

  const balanceSigned =
    result.totalVariancePerShift > 0
      ? `+${result.totalVariancePerShift.toLocaleString()}`
      : result.totalVariancePerShift.toLocaleString();

  return (
    <div className="space-y-5">
      {/* Executive Haier Royal Blue Banner */}
      <section className="haier-slide-header-bar text-white rounded-xl shadow-sm overflow-hidden">
        <div className="px-6 py-4 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div className="flex items-center gap-4 min-w-0">
            <div className="text-2xl font-display font-extrabold tracking-tight pr-4 border-r border-white/25 shrink-0">
              {ov.bannerBrand}
            </div>
            <div className="min-w-0">
              <h2 className="text-lg sm:text-xl font-display font-bold tracking-tight truncate">
                {ov.bannerTitle}
              </h2>
              <p className="text-xs sm:text-sm text-sky-100/95 mt-0.5 truncate">
                {ov.bannerSubtitle}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 md:text-right shrink-0">
            <TrendingUp className="w-7 h-7 text-sky-200 shrink-0 hidden sm:block" />
            <div>
              <div className="text-sm font-semibold text-white">
                {ov.bannerMottoPrimary}
              </div>
              <div className="text-xs text-sky-100/85">
                {ov.bannerMottoSecondary}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Main 2-Column Executive Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* SECTION 1: Input Information (Left 4 columns) */}
        <section className="lg:col-span-4 bg-white rounded-xl border border-blue-100 shadow-sm overflow-hidden">
          <div className="px-5 py-3.5 bg-[#F7FAFF] border-b border-blue-100 flex items-center gap-3">
            <span className="w-7 h-7 rounded-lg bg-[#005AAA] text-white font-mono text-sm font-bold flex items-center justify-center shrink-0">
              1
            </span>
            <div className="min-w-0">
              <h3 className="text-sm font-bold text-[#004586] truncate">
                {ov.sec1Title}
              </h3>
              <p className="text-xs text-slate-500 truncate">{ov.sec1Sub}</p>
            </div>
          </div>

          <div className="p-5 space-y-5">
            {/* Allocation Split Mode & Live Ratio */}
            <div className="space-y-2.5">
              <label className="block text-xs font-semibold text-slate-700">
                {ov.allocationLabel}
              </label>
              <div className="grid grid-cols-3 gap-1.5 bg-slate-100 p-1 rounded-lg">
                {(
                  [
                    { id: 'proportional', label: ov.modeProportional },
                    { id: 'priorityA', label: ov.modePriorityA },
                    { id: 'custom', label: ov.modeCustom },
                  ] as const
                ).map((mode) => {
                  const active = config.allocationMode === mode.id;
                  return (
                    <button
                      key={mode.id}
                      type="button"
                      onClick={() => handleSetAllocationMode(mode.id)}
                      className={`px-2 py-1.5 rounded-md text-xs font-semibold transition-colors whitespace-nowrap truncate ${
                        active
                          ? 'bg-[#005AAA] text-white shadow-sm'
                          : 'text-slate-600 hover:bg-white'
                      }`}
                    >
                      {mode.label}
                    </button>
                  );
                })}
              </div>

              <div className="flex items-center justify-between text-xs pt-1">
                <span className="text-slate-600 font-medium">
                  {ov.lineASplitLabel}:{' '}
                  <span className="font-mono tabular-nums font-bold text-[#005AAA]">
                    {shareAPct.toFixed(1)}%
                  </span>
                </span>
                <span className="text-slate-600 font-medium">
                  {ov.lineBSplitLabel}:{' '}
                  <span className="font-mono tabular-nums font-bold text-orange-600">
                    {shareBPct.toFixed(1)}%
                  </span>
                </span>
              </div>

              {config.allocationMode === 'custom' && (
                <div className="pt-1">
                  <input
                    type="range"
                    min={10}
                    max={90}
                    step={0.5}
                    value={config.customSplitRatioA}
                    onChange={(e) =>
                      onUpdateConfig((prev) => ({
                        ...prev,
                        customSplitRatioA: Number(e.target.value),
                      }))
                    }
                    className="w-full accent-[#005AAA]"
                    aria-label={ov.lineASplitLabel}
                  />
                </div>
              )}
            </div>

            {/* Production Volume Input */}
            <div className="space-y-2 pt-2 border-t border-slate-100">
              <label
                htmlFor="ov-prod-plan"
                className="block text-xs font-semibold text-slate-700"
              >
                {ov.volumeLabel}
              </label>
              <div className="flex items-center rounded-lg border border-blue-200 bg-white focus-within:ring-2 focus-within:ring-[#005AAA]/25 focus-within:border-[#005AAA] overflow-hidden">
                <input
                  id="ov-prod-plan"
                  type="number"
                  min={0}
                  step={100}
                  value={config.productionPlan}
                  onChange={(e) => {
                    const val = Math.max(0, Number(e.target.value) || 0);
                    onUpdateConfig((prev) => ({ ...prev, productionPlan: val }));
                  }}
                  className="w-full px-3.5 py-2.5 text-lg font-mono tabular-nums font-bold text-slate-900 focus:outline-none"
                />
                <span className="px-3 py-2.5 bg-[#F7FAFF] border-l border-blue-100 text-xs font-medium text-slate-600 whitespace-nowrap">
                  {t.common.unitsPerDay}
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-1.5 pt-1">
                <span className="text-xs text-slate-500 mr-1">{ov.presetsLabel}</span>
                {VOLUME_PRESETS.map((preset) => {
                  const isCurrent = config.productionPlan === preset;
                  return (
                    <button
                      key={preset}
                      type="button"
                      onClick={() =>
                        onUpdateConfig((prev) => ({ ...prev, productionPlan: preset }))
                      }
                      className={`px-2.5 py-1 rounded-md text-xs font-mono tabular-nums font-semibold transition-colors whitespace-nowrap shrink-0 ${
                        isCurrent
                          ? 'bg-[#005AAA] text-white'
                          : 'bg-slate-100 text-slate-700 hover:bg-blue-50 hover:text-[#005AAA]'
                      }`}
                    >
                      {preset.toLocaleString()}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Calculation Parameter Grid */}
            <div className="pt-3 border-t border-slate-100 space-y-3">
              <div className="text-xs font-bold text-[#004586]">
                {ov.paramsHeader}
              </div>

              <div className="grid grid-cols-3 gap-2.5">
                {/* Factory Takt Time (Read-only computed) */}
                <div>
                  <label className="block text-[11px] font-medium text-slate-500 mb-1 truncate">
                    {ov.factoryTaktLabel}
                  </label>
                  <div className="px-2.5 py-2 rounded-lg bg-[#F7FAFF] border border-blue-100 flex items-baseline justify-between gap-1">
                    <span className="font-mono tabular-nums text-sm font-bold text-[#005AAA]">
                      {result.factoryTaktTimeSec.toFixed(1)}
                    </span>
                    <span className="text-[11px] text-slate-500">s</span>
                  </div>
                </div>

                {/* Target UPPH */}
                <div>
                  <label
                    htmlFor="ov-upph-target"
                    className="block text-[11px] font-medium text-slate-500 mb-1 truncate"
                  >
                    {ov.upphTargetLabel}
                  </label>
                  <input
                    id="ov-upph-target"
                    type="number"
                    min={0.05}
                    max={2}
                    step={0.01}
                    value={config.upphTarget}
                    onChange={(e) => {
                      const val = Math.max(0.05, Number(e.target.value) || 0.21);
                      onUpdateConfig((prev) => ({ ...prev, upphTarget: val }));
                    }}
                    className="w-full px-2.5 py-2 rounded-lg border border-slate-200 text-sm font-mono tabular-nums font-bold text-slate-900 focus:outline-none focus:border-[#005AAA]"
                  />
                </div>

                {/* Working Time (hrs/day) */}
                <div>
                  <label
                    htmlFor="ov-work-hours"
                    className="block text-[11px] font-medium text-slate-500 mb-1 truncate"
                  >
                    {ov.workingTimeLabel}
                  </label>
                  <div className="flex items-center rounded-lg border border-slate-200 overflow-hidden">
                    <input
                      id="ov-work-hours"
                      type="number"
                      min={1}
                      max={24}
                      step={0.5}
                      value={result.totalProductionHours}
                      onChange={(e) => {
                        const totalHrs = Math.max(1, Math.min(24, Number(e.target.value) || 21));
                        const shifts = Math.max(1, config.shiftsPerDay);
                        onUpdateConfig((prev) => ({
                          ...prev,
                          shiftHours: Number((totalHrs / shifts).toFixed(2)),
                        }));
                      }}
                      className="w-full px-2 py-2 text-sm font-mono tabular-nums font-bold text-slate-900 focus:outline-none"
                    />
                    <span className="pr-2 text-[11px] text-slate-500">h</span>
                  </div>
                </div>
              </div>

              {/* Line A & Line B Eff (%) */}
              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label
                    htmlFor="ov-line-a-eff"
                    className="block text-[11px] font-medium text-slate-500 mb-1"
                  >
                    {ov.lineAEffLabel}
                  </label>
                  <div className="flex items-center rounded-lg border border-slate-200 overflow-hidden">
                    <input
                      id="ov-line-a-eff"
                      type="number"
                      min={20}
                      max={150}
                      step={1}
                      value={config.lineA.efficiency}
                      onChange={(e) => {
                        const val = Math.max(20, Math.min(150, Number(e.target.value) || 100));
                        onUpdateConfig((prev) => ({
                          ...prev,
                          lineA: { ...prev.lineA, efficiency: val },
                        }));
                      }}
                      className="w-full px-2.5 py-2 text-sm font-mono tabular-nums font-bold text-slate-900 focus:outline-none"
                    />
                    <span className="pr-2.5 text-xs text-slate-500">%</span>
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="ov-line-b-eff"
                    className="block text-[11px] font-medium text-slate-500 mb-1"
                  >
                    {ov.lineBEffLabel}
                  </label>
                  <div className="flex items-center rounded-lg border border-slate-200 overflow-hidden">
                    <input
                      id="ov-line-b-eff"
                      type="number"
                      min={20}
                      max={150}
                      step={1}
                      value={config.lineB.efficiency}
                      onChange={(e) => {
                        const val = Math.max(20, Math.min(150, Number(e.target.value) || 100));
                        onUpdateConfig((prev) => ({
                          ...prev,
                          lineB: { ...prev.lineB, efficiency: val },
                        }));
                      }}
                      className="w-full px-2.5 py-2 text-sm font-mono tabular-nums font-bold text-slate-900 focus:outline-none"
                    />
                    <span className="pr-2.5 text-xs text-slate-500">%</span>
                  </div>
                </div>
              </div>

              {/* Spare & Absenteeism Buffer */}
              <div className="pt-1">
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-xs font-medium text-slate-700">
                    {ov.spareBufferLabel}
                  </label>
                  <span className="font-mono tabular-nums text-xs font-bold text-[#005AAA]">
                    {displayBufferPct}%
                  </span>
                </div>
                <div className="grid grid-cols-5 gap-1.5">
                  {BUFFER_PRESETS.map((pct) => {
                    const active = buffersMatch && Math.abs(bufferA - pct) < 0.05;
                    return (
                      <button
                        key={pct}
                        type="button"
                        onClick={() => handleSetUniformBuffer(pct)}
                        className={`py-1.5 rounded-md text-xs font-mono tabular-nums font-semibold transition-colors whitespace-nowrap shrink-0 ${
                          active
                            ? 'bg-[#005AAA] text-white'
                            : 'bg-slate-100 text-slate-700 hover:bg-blue-50 hover:text-[#005AAA]'
                        }`}
                      >
                        {pct}%
                      </button>
                    );
                  })}
                </div>
                {!buffersMatch && (
                  <p className="mt-1.5 text-[11px] text-amber-700">
                    {ov.spareCustomHint} (A: {bufferA.toFixed(1)}% · B: {bufferB.toFixed(1)}%)
                  </p>
                )}
              </div>
            </div>

            {/* Action Buttons */}
            <div className="pt-2 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={handleTriggerCalculate}
                className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-[#005AAA] hover:bg-[#004586] text-white text-xs sm:text-sm font-semibold shadow-sm transition-colors whitespace-nowrap shrink-0"
              >
                {syncPulse ? (
                  <>
                    <Check className="w-4 h-4 shrink-0" />
                    {ov.btnRecalculated}
                  </>
                ) : (
                  <>
                    <Calculator className="w-4 h-4 shrink-0" />
                    {ov.btnCalculate}
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={onResetBaseline}
                className="inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold transition-colors whitespace-nowrap shrink-0"
              >
                <RotateCcw className="w-3.5 h-3.5 shrink-0" />
                {ov.btnReset}
              </button>
            </div>
          </div>
        </section>

        {/* SECTION 2: Result Summary & Charts (Right 8 columns) */}
        <div className="lg:col-span-8 space-y-5">
          {/* Result Summary KPI Card Container */}
          <section className="bg-white rounded-xl border border-blue-100 shadow-sm overflow-hidden">
            <div className="px-5 py-3.5 bg-[#F7FAFF] border-b border-blue-100 flex items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <span className="w-7 h-7 rounded-lg bg-[#005AAA] text-white font-mono text-sm font-bold flex items-center justify-center shrink-0">
                  2
                </span>
                <div className="min-w-0">
                  <h3 className="text-sm font-bold text-[#004586] truncate">
                    {ov.sec2Title}
                  </h3>
                  <p className="text-xs text-slate-500 truncate">{ov.sec2Sub}</p>
                </div>
              </div>

              <div className="hidden sm:flex items-center gap-3 text-xs text-slate-600 font-mono tabular-nums shrink-0">
                <span>
                  UPPH:{' '}
                  <strong className="text-[#005AAA]">
                    {result.effectiveFactoryUpph.toFixed(3)}
                  </strong>
                </span>
                <span className="text-slate-300">·</span>
                <span>
                  {config.shiftHours}h × {config.shiftsPerDay} ={' '}
                  <strong className="text-slate-900">{result.totalProductionHours}h</strong>
                </span>
              </div>
            </div>

            {/* 4 Precision KPI Columns separated cleanly */}
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-slate-100">
              {/* KPI 1: Required Manpower */}
              <div className="p-4 flex flex-col justify-between">
                <div className="flex items-center gap-2 text-xs font-semibold text-slate-600">
                  <Users className="w-4 h-4 text-[#005AAA] shrink-0" />
                  <span className="truncate">{ov.kpiRequired}</span>
                </div>
                <div className="mt-2.5 flex items-baseline gap-1.5">
                  <span className="text-3xl font-display font-bold font-mono tabular-nums text-[#005AAA]">
                    {result.totalRequiredPerShift.toLocaleString()}
                  </span>
                  <span className="text-xs font-medium text-slate-500">
                    {t.common.peoplePerShift}
                  </span>
                </div>
                <p className="mt-1.5 text-[11px] font-mono tabular-nums text-slate-500">
                  {ov.kpiRequiredSub(
                    result.totalExactRequiredPerShift.toFixed(1),
                    result.totalRequiredDailyTotal
                  )}
                </p>
              </div>

              {/* KPI 2: Available Manpower */}
              <div className="p-4 flex flex-col justify-between">
                <div className="flex items-center gap-2 text-xs font-semibold text-slate-600">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span className="truncate">{ov.kpiAvailable}</span>
                </div>
                <div className="mt-2.5 flex items-baseline gap-1.5">
                  <span className="text-3xl font-display font-bold font-mono tabular-nums text-emerald-700">
                    {result.totalActualOnHandPerShift.toLocaleString()}
                  </span>
                  <span className="text-xs font-medium text-slate-500">
                    {t.common.peoplePerShift}
                  </span>
                </div>
                <p className="mt-1.5 text-[11px] font-mono tabular-nums text-slate-500">
                  {ov.kpiAvailableSub(stdShiftARef.total, result.totalActualOnHandDailyTotal)}
                </p>
              </div>

              {/* KPI 3: Balance / Gap */}
              <div className="p-4 flex flex-col justify-between">
                <div className="flex items-center gap-2 text-xs font-semibold text-slate-600">
                  <Scale
                    className={`w-4 h-4 shrink-0 ${
                      result.totalVariancePerShift >= 0 ? 'text-emerald-600' : 'text-red-600'
                    }`}
                  />
                  <span className="truncate">{ov.kpiBalance}</span>
                </div>
                <div className="mt-2.5 flex items-baseline gap-1.5">
                  <span
                    className={`text-3xl font-display font-bold font-mono tabular-nums ${
                      result.totalVariancePerShift > 0
                        ? 'text-emerald-700'
                        : result.totalVariancePerShift < 0
                          ? 'text-red-600'
                          : 'text-slate-900'
                    }`}
                  >
                    {balanceSigned}
                  </span>
                  <span className="text-xs font-medium text-slate-500">
                    {t.common.peoplePerShift}
                  </span>
                </div>
                <p className="mt-1.5 text-[11px] text-slate-600">
                  {result.crossLineTransferablePeople > 0
                    ? ov.kpiTransferHint(result.crossLineTransferablePeople)
                    : result.totalVariancePerShift > 0
                      ? ov.kpiBalanceSurplus
                      : result.totalVariancePerShift < 0
                        ? ov.kpiBalanceShortage
                        : ov.kpiBalanceBalanced}
                </p>
              </div>

              {/* KPI 4: Utilization % with Radial Arc Gauge */}
              <div className="p-4 flex flex-col justify-between">
                <div className="flex items-center gap-2 text-xs font-semibold text-slate-600">
                  <Activity className="w-4 h-4 text-[#005AAA] shrink-0" />
                  <span className="truncate">{ov.kpiUtilization}</span>
                </div>
                <div className="mt-2 flex items-center gap-3">
                  <svg
                    viewBox="0 0 80 48"
                    className="w-20 h-12 shrink-0"
                    aria-hidden="true"
                  >
                    <path
                      d="M 10 42 A 30 30 0 0 1 70 42"
                      fill="none"
                      stroke="#E2E8F0"
                      strokeWidth="7"
                      strokeLinecap="round"
                    />
                    <path
                      d="M 10 42 A 30 30 0 0 1 70 42"
                      fill="none"
                      stroke={gaugeColor}
                      strokeWidth="7"
                      strokeLinecap="round"
                      strokeDasharray={`${gaugeStrokeDash.toFixed(1)} ${gaugeCircumference.toFixed(1)}`}
                    />
                  </svg>
                  <div className="font-mono tabular-nums text-2xl font-bold text-[#004586]">
                    {result.overallUtilizationPercent.toFixed(1)}%
                  </div>
                </div>
                <p className="mt-1 text-[11px] font-mono tabular-nums text-slate-500">
                  {ov.kpiUtilizationSub(config.productionPlan, result.combinedMaxDailyCapacity)}
                </p>
              </div>
            </div>
          </section>

          {/* Side-by-Side Analytics Charts */}
          <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
            {/* Left Chart (7 cols): Manpower Trend Grouped Vertical Bar Chart */}
            <section className="xl:col-span-7 bg-white rounded-xl border border-blue-100 shadow-sm p-5 flex flex-col justify-between">
              <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-100">
                <div className="flex items-center gap-2">
                  <BarChart3 className="w-4 h-4 text-[#005AAA] shrink-0" />
                  <h4 className="text-sm font-bold text-[#004586]">{ov.trendTitle}</h4>
                </div>
                <div className="flex items-center gap-4 text-xs">
                  <span className="inline-flex items-center gap-1.5 text-slate-700 font-medium">
                    <span className="w-2.5 h-2.5 rounded-sm bg-[#005AAA]" />
                    {ov.trendRequired}
                  </span>
                  <span className="inline-flex items-center gap-1.5 text-slate-700 font-medium">
                    <span className="w-2.5 h-2.5 rounded-sm bg-[#F97316]" />
                    {ov.trendAvailable}
                  </span>
                </div>
              </div>

              <div className="mt-4 relative">
                <svg
                  viewBox="0 0 480 225"
                  className="w-full h-56 overflow-visible"
                  role="img"
                  aria-label={ov.trendTitle}
                >
                  <defs>
                    <linearGradient id="ovReqBarGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#0284C7" />
                      <stop offset="100%" stopColor="#005AAA" />
                    </linearGradient>
                    <linearGradient id="ovAvailBarGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#FB923C" />
                      <stop offset="100%" stopColor="#EA580C" />
                    </linearGradient>
                  </defs>

                  {/* Horizontal grid lines */}
                  {[0, 0.25, 0.5, 0.75, 1].map((ratio, idx) => {
                    const y = 185 - ratio * 150;
                    const val = Math.round(trendMaxMp * ratio);
                    return (
                      <g key={idx}>
                        <line
                          x1={44}
                          y1={y}
                          x2={468}
                          y2={y}
                          stroke={ratio === 0 ? '#CBD5E1' : '#EEF2F6'}
                          strokeWidth={1}
                        />
                        <text
                          x={38}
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

                  {/* 5 Grouped Bar Pairs */}
                  {trendDays.map((day, i) => {
                    const groupX = 64 + i * 82;
                    const reqH = Math.max(4, (day.totalRequiredPerShift / trendMaxMp) * 150);
                    const availH = Math.max(4, (day.availablePerShift / trendMaxMp) * 150);
                    const reqY = 185 - reqH;
                    const availY = 185 - availH;
                    const isHovered = hoveredDayIdx === i;

                    return (
                      <g
                        key={day.date}
                        onMouseEnter={() => setHoveredDayIdx(i)}
                        onMouseLeave={() => setHoveredDayIdx(null)}
                        className="cursor-pointer"
                      >
                        {isHovered && (
                          <rect
                            x={groupX - 8}
                            y={20}
                            width={68}
                            height={170}
                            rx={6}
                            fill="#F1F5F9"
                          />
                        )}

                        {/* Required Bar */}
                        <rect
                          x={groupX}
                          y={reqY}
                          width={24}
                          height={reqH}
                          rx={3}
                          fill="url(#ovReqBarGrad)"
                        />
                        <text
                          x={groupX + 12}
                          y={reqY - 5}
                          textAnchor="middle"
                          fill="#004586"
                          fontSize="10"
                          fontWeight="700"
                          fontFamily="IBM Plex Mono, monospace"
                        >
                          {day.totalRequiredPerShift}
                        </text>

                        {/* Available Bar */}
                        <rect
                          x={groupX + 28}
                          y={availY}
                          width={24}
                          height={availH}
                          rx={3}
                          fill="url(#ovAvailBarGrad)"
                        />
                        <text
                          x={groupX + 40}
                          y={availY - 5}
                          textAnchor="middle"
                          fill="#C2410C"
                          fontSize="10"
                          fontWeight="700"
                          fontFamily="IBM Plex Mono, monospace"
                        >
                          {day.availablePerShift}
                        </text>

                        {/* X-axis label */}
                        <text
                          x={groupX + 26}
                          y={203}
                          textAnchor="middle"
                          fill="#334155"
                          fontSize="10.5"
                          fontWeight="600"
                          fontFamily="IBM Plex Mono, monospace"
                        >
                          {day.date.slice(5)}
                        </text>
                        <text
                          x={groupX + 26}
                          y={217}
                          textAnchor="middle"
                          fill="#64748B"
                          fontSize="9.5"
                        >
                          {day.dayLabel}
                        </text>
                      </g>
                    );
                  })}
                </svg>

                {/* Crisp Hover Summary Line */}
                <div className="mt-2 pt-2 border-t border-slate-100 flex items-center justify-between text-xs text-slate-600 min-h-[24px]">
                  {hoveredDayIdx !== null && trendDays[hoveredDayIdx] ? (
                    <>
                      <span className="font-mono tabular-nums font-semibold text-[#005AAA]">
                        {trendDays[hoveredDayIdx].date} ({trendDays[hoveredDayIdx].dayLabel})
                      </span>
                      <span className="font-mono tabular-nums">
                        Plan {trendDays[hoveredDayIdx].projectedPlan.toLocaleString()} u · Req{' '}
                        {trendDays[hoveredDayIdx].totalRequiredPerShift} · Gap{' '}
                        <strong
                          className={
                            trendDays[hoveredDayIdx].variancePerShift >= 0
                              ? 'text-emerald-700'
                              : 'text-red-600'
                          }
                        >
                          {trendDays[hoveredDayIdx].variancePerShift >= 0
                            ? `+${trendDays[hoveredDayIdx].variancePerShift}`
                            : trendDays[hoveredDayIdx].variancePerShift}
                        </strong>
                      </span>
                    </>
                  ) : (
                    <>
                      <span>
                        {ov.trendDayPrefix}1–{ov.trendDayPrefix}5
                      </span>
                      <span className="font-mono tabular-nums">
                        {trendDays[0]?.projectedPlan.toLocaleString() ?? 0} →{' '}
                        {trendDays[trendDays.length - 1]?.projectedPlan.toLocaleString() ?? 0}{' '}
                        {t.common.unitsPerDay}
                      </span>
                    </>
                  )}
                </div>
              </div>
            </section>

            {/* Right Chart (5 cols): Line & Model Mix Donut Chart */}
            <section className="xl:col-span-5 bg-white rounded-xl border border-blue-100 shadow-sm p-5 flex flex-col justify-between">
              <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-100">
                <div className="flex items-center gap-2 min-w-0">
                  <PieChartIcon className="w-4 h-4 text-[#005AAA] shrink-0" />
                  <h4 className="text-sm font-bold text-[#004586] truncate">
                    {ov.mixTitle}
                  </h4>
                </div>
                <div className="flex items-center bg-slate-100 p-0.5 rounded-lg shrink-0">
                  <button
                    type="button"
                    onClick={() => {
                      setMixChartMode('lines');
                      setHoveredSliceIdx(null);
                    }}
                    className={`px-2 py-1 rounded-md text-[11px] font-semibold whitespace-nowrap shrink-0 transition-colors ${
                      mixChartMode === 'lines'
                        ? 'bg-[#005AAA] text-white'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {ov.mixModeLines}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setMixChartMode('models');
                      setHoveredSliceIdx(null);
                    }}
                    className={`px-2 py-1 rounded-md text-[11px] font-semibold whitespace-nowrap shrink-0 transition-colors ${
                      mixChartMode === 'models'
                        ? 'bg-[#005AAA] text-white'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {ov.mixModeModels}
                  </button>
                </div>
              </div>

              <div className="mt-4 flex flex-col sm:flex-row items-center gap-4 flex-1">
                {/* SVG Donut */}
                <div className="relative w-40 h-40 shrink-0">
                  <svg viewBox="0 0 160 160" className="w-full h-full">
                    {(() => {
                      let cursor = 0;
                      return activeDonutSlices.map((slice, idx) => {
                        const angle = (slice.pct / 100) * 360;
                        const startAngle = cursor;
                        const endAngle = cursor + angle;
                        cursor = endAngle;

                        const isHovered = hoveredSliceIdx === idx;
                        const path = describeDonutArc(
                          80,
                          80,
                          isHovered ? 73 : 70,
                          40,
                          startAngle,
                          endAngle
                        );
                        const midAngle = startAngle + angle / 2;
                        const labelPos = polarToCartesian(80, 80, 55, midAngle);

                        return (
                          <g
                            key={slice.label}
                            onMouseEnter={() => setHoveredSliceIdx(idx)}
                            onMouseLeave={() => setHoveredSliceIdx(null)}
                            className="cursor-pointer"
                          >
                            <path
                              d={path}
                              fill={slice.color}
                              stroke="#FFFFFF"
                              strokeWidth="2"
                            />
                            {slice.pct >= 9 && (
                              <text
                                x={labelPos.x}
                                y={labelPos.y + 3}
                                textAnchor="middle"
                                fill="#FFFFFF"
                                fontSize="10"
                                fontWeight="700"
                                fontFamily="IBM Plex Mono, monospace"
                              >
                                {Math.round(slice.pct)}%
                              </text>
                            )}
                          </g>
                        );
                      });
                    })()}
                  </svg>

                  {/* Center Readout */}
                  <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
                    <span className="font-mono tabular-nums text-base font-bold text-slate-900">
                      {hoveredSliceIdx !== null && activeDonutSlices[hoveredSliceIdx]
                        ? `${activeDonutSlices[hoveredSliceIdx].pct.toFixed(1)}%`
                        : mixChartMode === 'lines'
                          ? config.productionPlan.toLocaleString()
                          : (w1Mix?.totalPlanWeekly ?? 0).toLocaleString()}
                    </span>
                    <span className="text-[10px] text-slate-500 font-medium max-w-[68px] truncate">
                      {hoveredSliceIdx !== null && activeDonutSlices[hoveredSliceIdx]
                        ? activeDonutSlices[hoveredSliceIdx].label
                        : ov.mixCenterLabel}
                    </span>
                  </div>
                </div>

                {/* Clean Legend List */}
                <div className="w-full space-y-2 text-xs">
                  <div className="text-[11px] font-semibold text-slate-500">
                    {ov.mixVolumeShare}
                  </div>
                  <div className="space-y-1.5 max-h-40 overflow-y-auto pr-1">
                    {activeDonutSlices.map((slice, idx) => (
                      <div
                        key={slice.label}
                        onMouseEnter={() => setHoveredSliceIdx(idx)}
                        onMouseLeave={() => setHoveredSliceIdx(null)}
                        className={`flex items-center justify-between gap-2 px-2 py-1 rounded-md transition-colors cursor-pointer ${
                          hoveredSliceIdx === idx ? 'bg-blue-50' : ''
                        }`}
                      >
                        <span className="flex items-center gap-2 min-w-0">
                          <span
                            className="w-2.5 h-2.5 rounded-full shrink-0"
                            style={{ backgroundColor: slice.color }}
                          />
                          <span className="font-medium text-slate-800 truncate">
                            {slice.label}
                          </span>
                        </span>
                        <span className="font-mono tabular-nums text-slate-700 font-semibold whitespace-nowrap shrink-0">
                          {slice.pct.toFixed(1)}% · {slice.value.toLocaleString()}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </section>
          </div>
        </div>
      </div>

      {/* SECTION 3: Full-Width Precision Planning Details Table */}
      <section className="bg-white rounded-xl border border-blue-100 shadow-sm overflow-hidden">
        <div className="px-5 py-3.5 bg-[#F7FAFF] border-b border-blue-100 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <span className="w-7 h-7 rounded-lg bg-[#005AAA] text-white font-mono text-sm font-bold flex items-center justify-center shrink-0">
              3
            </span>
            <div className="min-w-0">
              <h3 className="text-sm font-bold text-[#004586] truncate">
                {ov.sec3Title}
              </h3>
              <p className="text-xs text-slate-500 truncate">{ov.sec3Sub}</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => onNavigate('innovation')}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-blue-200 bg-white hover:bg-blue-50 text-[#005AAA] text-xs font-semibold transition-colors whitespace-nowrap shrink-0"
            >
              {ov.quickGoOptimizer}
              <ArrowRight className="w-3.5 h-3.5 shrink-0" />
            </button>
            <button
              type="button"
              onClick={() => onNavigate('flowchart')}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-blue-200 bg-white hover:bg-blue-50 text-[#005AAA] text-xs font-semibold transition-colors whitespace-nowrap shrink-0"
            >
              {ov.quickGoFlowchart}
              <ArrowRight className="w-3.5 h-3.5 shrink-0" />
            </button>
            <button
              type="button"
              onClick={() => onNavigate('lines')}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold transition-colors whitespace-nowrap shrink-0"
            >
              {ov.quickGoLines}
            </button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-blue-50/70 text-[#004586] border-b border-blue-100 text-xs font-semibold">
                <th className="py-3 px-4 whitespace-nowrap">{ov.colLine}</th>
                <th className="py-3 px-3 text-right whitespace-nowrap">{ov.colTargetUph}</th>
                <th className="py-3 px-3 text-right whitespace-nowrap">{ov.colEff}</th>
                <th className="py-3 px-3 text-right whitespace-nowrap">{ov.colUpph}</th>
                <th className="py-3 px-3 text-right whitespace-nowrap">{ov.colVolume}</th>
                <th className="py-3 px-3 text-right whitespace-nowrap">{ov.colExactMp}</th>
                <th className="py-3 px-3 text-right whitespace-nowrap">{ov.colRequiredMp}</th>
                <th className="py-3 px-3 text-right whitespace-nowrap">{ov.colAvailableMp}</th>
                <th className="py-3 px-3 text-right whitespace-nowrap">{ov.colGap}</th>
                <th className="py-3 px-3 text-right whitespace-nowrap">{ov.colBreakEvenEff}</th>
                <th className="py-3 px-4 whitespace-nowrap">{ov.colStatus}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {/* A-Line Row */}
              <tr className="hover:bg-blue-50/30 transition-colors">
                <td className="py-3.5 px-4 font-bold text-[#004586] whitespace-nowrap">
                  {ov.lineARow}
                </td>
                <td className="py-3.5 px-3 text-right font-mono tabular-nums text-slate-800 whitespace-nowrap">
                  {result.lineA.effectiveUph.toFixed(1)}{' '}
                  <span className="text-xs text-slate-400">/ {result.lineA.nominalUph}</span>
                </td>
                <td className="py-3.5 px-3 text-right font-mono tabular-nums font-semibold text-slate-800">
                  {result.lineA.efficiency.toFixed(0)}%
                </td>
                <td className="py-3.5 px-3 text-right font-mono tabular-nums text-slate-700">
                  {result.lineA.effectiveUpph.toFixed(3)}
                </td>
                <td className="py-3.5 px-3 text-right font-mono tabular-nums font-semibold text-slate-900">
                  {result.lineA.allocatedPlan.toLocaleString()}
                </td>
                <td className="py-3.5 px-3 text-right font-mono tabular-nums text-slate-600">
                  {result.lineA.exactRequiredPerShift.toFixed(1)}
                </td>
                <td className="py-3.5 px-3 text-right font-mono tabular-nums font-bold text-[#005AAA]">
                  {result.lineA.requiredPerShift.toLocaleString()}
                </td>
                <td className="py-3.5 px-3 text-right font-mono tabular-nums font-semibold text-slate-800">
                  {result.lineA.actualOnHandPerShift.toLocaleString()}
                </td>
                <td
                  className={`py-3.5 px-3 text-right font-mono tabular-nums font-bold ${
                    result.lineA.variancePerShift > 0
                      ? 'text-emerald-700'
                      : result.lineA.variancePerShift < 0
                        ? 'text-red-600'
                        : 'text-slate-600'
                  }`}
                >
                  {result.lineA.variancePerShift > 0
                    ? `+${result.lineA.variancePerShift}`
                    : result.lineA.variancePerShift}
                </td>
                <td className="py-3.5 px-3 text-right font-mono tabular-nums text-slate-700">
                  {result.lineA.breakEvenEffPercent.toFixed(1)}%
                </td>
                <td className="py-3.5 px-4">{renderLineStatus(result.lineA.status)}</td>
              </tr>

              {/* B-Line Row */}
              <tr className="hover:bg-blue-50/30 transition-colors">
                <td className="py-3.5 px-4 font-bold text-[#004586] whitespace-nowrap">
                  {ov.lineBRow}
                </td>
                <td className="py-3.5 px-3 text-right font-mono tabular-nums text-slate-800 whitespace-nowrap">
                  {result.lineB.effectiveUph.toFixed(1)}{' '}
                  <span className="text-xs text-slate-400">/ {result.lineB.nominalUph}</span>
                </td>
                <td className="py-3.5 px-3 text-right font-mono tabular-nums font-semibold text-slate-800">
                  {result.lineB.efficiency.toFixed(0)}%
                </td>
                <td className="py-3.5 px-3 text-right font-mono tabular-nums text-slate-700">
                  {result.lineB.effectiveUpph.toFixed(3)}
                </td>
                <td className="py-3.5 px-3 text-right font-mono tabular-nums font-semibold text-slate-900">
                  {result.lineB.allocatedPlan.toLocaleString()}
                </td>
                <td className="py-3.5 px-3 text-right font-mono tabular-nums text-slate-600">
                  {result.lineB.exactRequiredPerShift.toFixed(1)}
                </td>
                <td className="py-3.5 px-3 text-right font-mono tabular-nums font-bold text-[#005AAA]">
                  {result.lineB.requiredPerShift.toLocaleString()}
                </td>
                <td className="py-3.5 px-3 text-right font-mono tabular-nums font-semibold text-slate-800">
                  {result.lineB.actualOnHandPerShift.toLocaleString()}
                </td>
                <td
                  className={`py-3.5 px-3 text-right font-mono tabular-nums font-bold ${
                    result.lineB.variancePerShift > 0
                      ? 'text-emerald-700'
                      : result.lineB.variancePerShift < 0
                        ? 'text-red-600'
                        : 'text-slate-600'
                  }`}
                >
                  {result.lineB.variancePerShift > 0
                    ? `+${result.lineB.variancePerShift}`
                    : result.lineB.variancePerShift}
                </td>
                <td className="py-3.5 px-3 text-right font-mono tabular-nums text-slate-700">
                  {result.lineB.breakEvenEffPercent.toFixed(1)}%
                </td>
                <td className="py-3.5 px-4">{renderLineStatus(result.lineB.status)}</td>
              </tr>

              {/* Total Row */}
              <tr className="bg-[#F7FAFF] font-bold border-t-2 border-blue-200">
                <td className="py-3.5 px-4 text-slate-900 whitespace-nowrap">
                  {ov.totalRow}
                </td>
                <td className="py-3.5 px-3 text-right font-mono tabular-nums text-slate-900 whitespace-nowrap">
                  {result.combinedEffectiveUph.toFixed(1)}{' '}
                  <span className="text-xs font-normal text-slate-500">
                    / {result.combinedNominalUph}
                  </span>
                </td>
                <td className="py-3.5 px-3 text-right font-mono tabular-nums text-slate-900">
                  {avgEffWeighted.toFixed(1)}%
                </td>
                <td className="py-3.5 px-3 text-right font-mono tabular-nums text-slate-900">
                  {result.effectiveFactoryUpph.toFixed(3)}
                </td>
                <td className="py-3.5 px-3 text-right font-mono tabular-nums text-[#005AAA]">
                  {config.productionPlan.toLocaleString()}
                </td>
                <td className="py-3.5 px-3 text-right font-mono tabular-nums text-slate-700">
                  {result.totalExactRequiredPerShift.toFixed(1)}
                </td>
                <td className="py-3.5 px-3 text-right font-mono tabular-nums text-[#005AAA]">
                  {result.totalRequiredPerShift.toLocaleString()}
                </td>
                <td className="py-3.5 px-3 text-right font-mono tabular-nums text-slate-900">
                  {result.totalActualOnHandPerShift.toLocaleString()}
                </td>
                <td
                  className={`py-3.5 px-3 text-right font-mono tabular-nums ${
                    result.totalVariancePerShift > 0
                      ? 'text-emerald-700'
                      : result.totalVariancePerShift < 0
                        ? 'text-red-600'
                        : 'text-slate-900'
                  }`}
                >
                  {balanceSigned}
                </td>
                <td className="py-3.5 px-3 text-right font-mono tabular-nums text-slate-900">
                  {factoryBreakEvenEff.toFixed(1)}%
                </td>
                <td className="py-3.5 px-4">{renderLineStatus(factoryStatus)}</td>
              </tr>
            </tbody>
          </table>
        </div>

        {/* Concise Factory Engineering Alignment Footer Strip */}
        <div className="px-5 py-3 bg-slate-50/90 border-t border-blue-100 grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
          <div className="flex items-center justify-between md:justify-start md:gap-2">
            <span className="text-slate-500 font-medium">{ov.alignStdLabel}:</span>
            <span className="font-mono tabular-nums font-bold text-slate-800">
              A {stdShiftARef.lineA} + B {stdShiftARef.lineB} = {stdShiftARef.total}{' '}
              {t.common.peoplePerShift}
            </span>
          </div>
          <div className="flex items-center justify-between md:justify-center md:gap-2">
            <span className="text-slate-500 font-medium">{ov.alignMixW1Label}:</span>
            <span className="font-mono tabular-nums font-bold text-[#005AAA]">
              {w1Mix
                ? `${w1Mix.combinedWeightedCtSec.toFixed(1)}s · ${w1Mix.optimalHeadcountPerShift.toLocaleString()} ${t.common.peoplePerShift}`
                : '—'}
            </span>
          </div>
          <div className="flex items-center justify-between md:justify-end md:gap-2">
            <span className="text-slate-500 font-medium">{ov.alignTransferLabel}:</span>
            <span className="font-mono tabular-nums font-bold text-emerald-700">
              {result.crossLineTransferablePeople > 0
                ? `${result.crossLineTransferablePeople} ${t.common.peoplePerShift} (${
                    result.crossLineTransferDirection === 'AtoB' ? 'A → B' : 'B → A'
                  })`
                : ov.alignNoneTransfer}
            </span>
          </div>
        </div>
      </section>
    </div>
  );
};
