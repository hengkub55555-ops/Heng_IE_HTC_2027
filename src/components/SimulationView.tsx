import React, { useMemo, useState } from 'react';
import { Check, RotateCcw } from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext';
import {
  AllocationMode,
  IEConfig,
  MixModelData,
  StdManpowerData,
  WeekKey,
} from '../types/manpower';
import {
  calculateFactoryManpower,
  DEFAULT_IE_CONFIG,
  normalizeUnifiedMixData,
} from '../utils/ieCalculator';

interface SimulationViewProps {
  config: IEConfig;
  mixData: MixModelData;
  stdManpower: StdManpowerData;
  onApplySimulation: (nextConfig: IEConfig) => void;
}

type MixLineTab = 'unified' | 'lineA';

function classifyStationGroup(detail: string, isSpare?: boolean): string {
  if (isSpare) return 'Spare (DL)';
  const d = detail.toLowerCase();
  if (d.includes('roll')) return 'Roll Former';
  if (d.includes('inner')) return 'Inner Box';
  if (d.includes('pre-assy')) return 'Cab Pre-Assy';
  if (d.includes('foam')) return 'Cabinet PU Foam';
  if (d.includes('final') || d.includes('fina&packing') || d.includes('packing')) {
    return 'Final & Packing';
  }
  if (d.includes('vacuum') || d.includes('cooling')) return 'System & Vacuum';
  if (d.includes('system') || d.includes('assembly')) return 'Assembly & System';
  if (d.includes('condenser')) return 'Condenser';
  return 'Other Process';
}

export const SimulationView: React.FC<SimulationViewProps> = ({
  config,
  mixData,
  stdManpower,
  onApplySimulation,
}) => {
  const { t } = useLanguage();

  const [simPlan, setSimPlan] = useState<number>(config.productionPlan);
  const [simEffA, setSimEffA] = useState<number>(config.lineA.efficiency);
  const [simEffB, setSimEffB] = useState<number>(config.lineB.efficiency);
  const [simShiftHours, setSimShiftHours] = useState<number>(config.shiftHours);
  const [simShiftsPerDay, setSimShiftsPerDay] = useState<number>(config.shiftsPerDay);
  const [simAllocMode, setSimAllocMode] = useState<AllocationMode>(config.allocationMode);
  const [simSplitA, setSimSplitA] = useState<number>(config.customSplitRatioA);

  const [hoverStepIdx, setHoverStepIdx] = useState<number | null>(null);
  const [mixLineTab, setMixLineTab] = useState<MixLineTab>('unified');
  const [mixWeek, setMixWeek] = useState<WeekKey>('w1');
  const [justApplied, setJustApplied] = useState(false);

  const activeResult = useMemo(() => calculateFactoryManpower(config), [config]);

  const simConfig: IEConfig = useMemo(
    () => ({
      ...config,
      productionPlan: Math.max(500, simPlan),
      shiftHours: Math.max(4, Math.min(16, simShiftHours)),
      shiftsPerDay: Math.max(1, Math.min(3, simShiftsPerDay)),
      allocationMode: simAllocMode,
      customSplitRatioA: Math.max(0, Math.min(100, simSplitA)),
      lineA: { ...config.lineA, efficiency: Math.max(20, Math.min(130, simEffA)) },
      lineB: { ...config.lineB, efficiency: Math.max(20, Math.min(130, simEffB)) },
    }),
    [config, simPlan, simEffA, simEffB, simShiftHours, simShiftsPerDay, simAllocMode, simSplitA]
  );

  const simResult = useMemo(() => calculateFactoryManpower(simConfig), [simConfig]);

  const syncFromActive = () => {
    setSimPlan(config.productionPlan);
    setSimEffA(config.lineA.efficiency);
    setSimEffB(config.lineB.efficiency);
    setSimShiftHours(config.shiftHours);
    setSimShiftsPerDay(config.shiftsPerDay);
    setSimAllocMode(config.allocationMode);
    setSimSplitA(config.customSplitRatioA);
  };

  const applyPreset = (preset: 'active' | 'baseline' | 'surge15' | 'peak25' | 'effDrop') => {
    if (preset === 'active') {
      syncFromActive();
      return;
    }
    if (preset === 'baseline') {
      setSimPlan(DEFAULT_IE_CONFIG.productionPlan);
      setSimEffA(100);
      setSimEffB(100);
      setSimShiftHours(DEFAULT_IE_CONFIG.shiftHours);
      setSimShiftsPerDay(DEFAULT_IE_CONFIG.shiftsPerDay);
      setSimAllocMode('proportional');
      return;
    }
    if (preset === 'surge15') {
      setSimPlan(Math.round((config.productionPlan * 1.15) / 50) * 50);
      setSimEffA(config.lineA.efficiency);
      setSimEffB(config.lineB.efficiency);
      return;
    }
    if (preset === 'peak25') {
      setSimPlan(Math.round((config.productionPlan * 1.25) / 50) * 50);
      setSimEffA(config.lineA.efficiency);
      setSimEffB(config.lineB.efficiency);
      return;
    }
    setSimPlan(config.productionPlan);
    setSimEffA(Math.max(50, config.lineA.efficiency - 10));
    setSimEffB(Math.max(50, config.lineB.efficiency - 10));
  };

  const handleApplyToSystem = () => {
    onApplySimulation(simConfig);
    setJustApplied(true);
    window.setTimeout(() => setJustApplied(false), 2600);
  };

  // Proportions
  const volShareA =
    simConfig.productionPlan > 0
      ? (simResult.lineA.allocatedPlan / simConfig.productionPlan) * 100
      : 50;
  const volShareB = 100 - volShareA;

  const mpShareA =
    simResult.totalRequiredPerShift > 0
      ? (simResult.lineA.requiredPerShift / simResult.totalRequiredPerShift) * 100
      : 50;
  const mpShareB = 100 - mpShareA;

  const deltaFromActive = simResult.totalRequiredPerShift - activeResult.totalRequiredPerShift;
  const onHand = simResult.totalActualOnHandPerShift;
  const coveragePct =
    simResult.totalRequiredPerShift > 0
      ? (onHand / simResult.totalRequiredPerShift) * 100
      : 100;

  // Coverage Bar Segments (normalized 100% bar)
  const coverageDenominator = Math.max(onHand, simResult.totalRequiredPerShift, 1);
  const usedShare =
    (Math.min(onHand, simResult.totalRequiredPerShift) / coverageDenominator) * 100;
  const surplusShare =
    onHand > simResult.totalRequiredPerShift
      ? ((onHand - simResult.totalRequiredPerShift) / coverageDenominator) * 100
      : 0;
  const shortageShare =
    simResult.totalRequiredPerShift > onHand
      ? ((simResult.totalRequiredPerShift - onHand) / coverageDenominator) * 100
      : 0;

  // Multi-Volume Scenario Bars (-20%, -10%, Current Sim, +10%, +20%)
  const scenarioSteps = useMemo(() => {
    const multipliers = [0.8, 0.9, 1.0, 1.1, 1.2];
    return multipliers.map((mult, idx) => {
      const planVal = Math.max(500, Math.round((simConfig.productionPlan * mult) / 50) * 50);
      const calc = calculateFactoryManpower({ ...simConfig, productionPlan: planVal });
      const total = Math.max(1, calc.totalRequiredPerShift);
      return {
        idx,
        multLabel:
          mult === 1
            ? `${t.simulation.scenarioCurrentTag}`
            : `${mult > 1 ? '+' : ''}${Math.round((mult - 1) * 100)}%`,
        isCurrent: mult === 1,
        planVal,
        lineAMp: calc.lineA.requiredPerShift,
        lineBMp: calc.lineB.requiredPerShift,
        totalMp: calc.totalRequiredPerShift,
        shareAPct: (calc.lineA.requiredPerShift / total) * 100,
        shareBPct: (calc.lineB.requiredPerShift / total) * 100,
        isShortageAlert: calc.isShortageAlert,
        variance: calc.totalVariancePerShift,
      };
    });
  }, [simConfig, t.simulation.scenarioCurrentTag]);

  // SVG chart dimensions for Scenario Stacked Bar Chart
  const svgW = 760;
  const svgH = 290;
  const padL = 56;
  const padR = 24;
  const padT = 30;
  const padB = 48;
  const plotW = svgW - padL - padR;
  const plotH = svgH - padT - padB;
  const thresholdLimit = onHand + config.shortageThresholdPeople;
  const maxStepY = Math.max(
    ...scenarioSteps.map((s) => s.totalMp),
    thresholdLimit,
    onHand
  );
  const yCeiling = Math.ceil((maxStepY + 120) / 200) * 200;
  const getY = (val: number) => padT + plotH - (val / Math.max(1, yCeiling)) * plotH;
  const yTicks = [0, 0.25, 0.5, 0.75, 1].map((r) => Math.round(yCeiling * r));
  const stepWidth = plotW / scenarioSteps.length;
  const barWidth = Math.min(72, stepWidth * 0.54);
  const hoveredStep = hoverStepIdx !== null ? scenarioSteps[hoverStepIdx] : null;

  // Mix-Model Proportional Bar Breakdown
  const normalizedMix = useMemo(() => normalizeUnifiedMixData(mixData), [mixData]);
  const mixModelBars = useMemo(() => {
    const rows =
      mixLineTab === 'lineA' ? normalizedMix.lineA.models : normalizedMix.block1.models;
    const targetMp =
      mixLineTab === 'lineA'
        ? simResult.lineA.requiredPerShift
        : simResult.lineB.requiredPerShift;

    const totalVol = rows.reduce((s, r) => s + Math.max(0, r[mixWeek]), 0);
    const totalWorkSec = rows.reduce(
      (s, r) => s + Math.max(0, r[mixWeek]) * Math.max(0, r.ctSec),
      0
    );

    return rows
      .map((r) => {
        const qty = Math.max(0, r[mixWeek]);
        const workSec = qty * Math.max(0, r.ctSec);
        const volPct = totalVol > 0 ? (qty / totalVol) * 100 : 0;
        const mpPct = totalWorkSec > 0 ? (workSec / totalWorkSec) * 100 : 0;
        const estPeople = Math.round((mpPct / 100) * targetMp);
        return {
          id: r.id,
          modelName: r.modelName,
          ctSec: r.ctSec,
          qty,
          volPct,
          mpPct,
          estPeople,
          isHighCtIntensive: mpPct - volPct > 3,
        };
      })
      .sort((a, b) => b.mpPct - a.mpPct);
  }, [normalizedMix, mixLineTab, mixWeek, simResult.lineA.requiredPerShift, simResult.lineB.requiredPerShift]);

  // Station / Process Proportion Breakdown scaled from STD Manpower RF A & B
  const stationBars = useMemo(() => {
    const shiftFilter = 'Shift-A';
    const baseA = stdManpower.lineA
      .filter((r) => r.shift === shiftFilter)
      .reduce((s, r) => s + r.newStd, 0);
    const baseB = stdManpower.lineB
      .filter((r) => r.shift === shiftFilter)
      .reduce((s, r) => s + r.newStd, 0);

    const scaleA = baseA > 0 ? simResult.lineA.requiredPerShift / baseA : 1;
    const scaleB = baseB > 0 ? simResult.lineB.requiredPerShift / baseB : 1;

    const map = new Map<string, { lineA: number; lineB: number }>();

    stdManpower.lineA
      .filter((r) => r.shift === shiftFilter)
      .forEach((r) => {
        const group = classifyStationGroup(r.detail, r.isSpare);
        const prev = map.get(group) ?? { lineA: 0, lineB: 0 };
        map.set(group, { ...prev, lineA: prev.lineA + r.newStd * scaleA });
      });

    stdManpower.lineB
      .filter((r) => r.shift === shiftFilter)
      .forEach((r) => {
        const group = classifyStationGroup(r.detail, r.isSpare);
        const prev = map.get(group) ?? { lineA: 0, lineB: 0 };
        map.set(group, { ...prev, lineB: prev.lineB + r.newStd * scaleB });
      });

    const list = Array.from(map.entries()).map(([group, val]) => {
      const aPeople = Math.round(val.lineA);
      const bPeople = Math.round(val.lineB);
      const total = aPeople + bPeople;
      return { group, aPeople, bPeople, total };
    });

    const grand = list.reduce((s, x) => s + x.total, 0);
    return list
      .map((x) => ({
        ...x,
        sharePct: grand > 0 ? (x.total / grand) * 100 : 0,
      }))
      .sort((a, b) => b.total - a.total);
  }, [stdManpower, simResult.lineA.requiredPerShift, simResult.lineB.requiredPerShift]);

  const maxStationShare = Math.max(...stationBars.map((s) => s.sharePct), 1);

  return (
    <div className="space-y-6">
      {/* Simulation Control & Scenario Builder */}
      <section className="rounded-xl bg-white border border-blue-100 p-5 sm:p-6 space-y-5">
        <div className="flex flex-col xl:flex-row xl:items-center xl:justify-between gap-4 pb-4 border-b border-blue-100">
          <div>
            <h2 className="font-display text-base font-semibold text-[#004586]">
              {t.simulation.title}
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">{t.simulation.subtitle}</p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {(
              [
                { id: 'active', label: t.simulation.presetActive },
                { id: 'baseline', label: t.simulation.presetBaseline },
                { id: 'surge15', label: t.simulation.presetSurge15 },
                { id: 'peak25', label: t.simulation.presetPeak25 },
                { id: 'effDrop', label: t.simulation.presetEffDrop },
              ] as const
            ).map((preset) => (
              <button
                key={preset.id}
                type="button"
                onClick={() => applyPreset(preset.id)}
                className="px-3 py-1.5 rounded-lg border border-blue-200 bg-[#F7FAFF] text-xs font-medium text-[#004586] hover:bg-blue-100/70 transition-colors whitespace-nowrap shrink-0"
              >
                {preset.label}
              </button>
            ))}
          </div>
        </div>

        {/* Sliders & Parameter Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-5">
          {/* Plan Slider */}
          <div className="space-y-2">
            <div className="flex items-center justify-between gap-2">
              <label htmlFor="sim-plan-input" className="text-xs font-medium text-slate-600">
                {t.simulation.planLabel}
              </label>
              <input
                id="sim-plan-input"
                type="number"
                min={500}
                max={12000}
                step={50}
                value={simPlan}
                onChange={(e) => setSimPlan(Math.max(500, Number(e.target.value) || 500))}
                className="w-24 px-2.5 py-1 text-right font-mono tabular-nums text-sm font-semibold rounded-lg border border-blue-200 text-[#005AAA] bg-white focus:outline-none focus:ring-2 focus:ring-[#005AAA]"
              />
            </div>
            <input
              type="range"
              min={3000}
              max={10000}
              step={50}
              value={Math.min(10000, Math.max(3000, simPlan))}
              onChange={(e) => setSimPlan(Number(e.target.value))}
              aria-label={t.simulation.planLabel}
              className="w-full accent-[#005AAA] cursor-pointer"
            />
            <div className="flex justify-between text-[11px] font-mono text-slate-400">
              <span>3,000</span>
              <span>6,000</span>
              <span>10,000</span>
            </div>
          </div>

          {/* Line A Eff Slider */}
          <div className="space-y-2">
            <div className="flex items-center justify-between gap-2">
              <label htmlFor="sim-effa-input" className="text-xs font-medium text-slate-600">
                {t.simulation.effALabel}
              </label>
              <input
                id="sim-effa-input"
                type="number"
                min={20}
                max={130}
                step={1}
                value={simEffA}
                onChange={(e) => setSimEffA(Math.max(20, Math.min(130, Number(e.target.value) || 20)))}
                className="w-20 px-2.5 py-1 text-right font-mono tabular-nums text-sm font-semibold rounded-lg border border-blue-200 text-[#005AAA] bg-white focus:outline-none focus:ring-2 focus:ring-[#005AAA]"
              />
            </div>
            <input
              type="range"
              min={50}
              max={120}
              step={1}
              value={Math.min(120, Math.max(50, simEffA))}
              onChange={(e) => setSimEffA(Number(e.target.value))}
              aria-label={t.simulation.effALabel}
              className="w-full accent-[#005AAA] cursor-pointer"
            />
            <div className="flex justify-between text-[11px] font-mono text-slate-400">
              <span>50%</span>
              <span>85%</span>
              <span>100%</span>
              <span>120%</span>
            </div>
          </div>

          {/* Line B Eff Slider */}
          <div className="space-y-2">
            <div className="flex items-center justify-between gap-2">
              <label htmlFor="sim-effb-input" className="text-xs font-medium text-slate-600">
                {t.simulation.effBLabel}
              </label>
              <input
                id="sim-effb-input"
                type="number"
                min={20}
                max={130}
                step={1}
                value={simEffB}
                onChange={(e) => setSimEffB(Math.max(20, Math.min(130, Number(e.target.value) || 20)))}
                className="w-20 px-2.5 py-1 text-right font-mono tabular-nums text-sm font-semibold rounded-lg border border-blue-200 text-[#0284C7] bg-white focus:outline-none focus:ring-2 focus:ring-[#005AAA]"
              />
            </div>
            <input
              type="range"
              min={50}
              max={120}
              step={1}
              value={Math.min(120, Math.max(50, simEffB))}
              onChange={(e) => setSimEffB(Number(e.target.value))}
              aria-label={t.simulation.effBLabel}
              className="w-full accent-[#0284C7] cursor-pointer"
            />
            <div className="flex justify-between text-[11px] font-mono text-slate-400">
              <span>50%</span>
              <span>85%</span>
              <span>100%</span>
              <span>120%</span>
            </div>
          </div>

          {/* Shift Hours + Shifts/Day */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="sim-shift-h" className="block text-xs font-medium text-slate-600 mb-1.5">
                {t.simulation.shiftHoursLabel}
              </label>
              <input
                id="sim-shift-h"
                type="number"
                min={4}
                max={16}
                step={0.5}
                value={simShiftHours}
                onChange={(e) => setSimShiftHours(Math.max(4, Number(e.target.value) || 4))}
                className="w-full px-3 py-2 text-right font-mono tabular-nums text-sm font-semibold rounded-lg border border-blue-200 text-slate-900 bg-white focus:outline-none focus:ring-2 focus:ring-[#005AAA]"
              />
            </div>
            <div>
              <label htmlFor="sim-shifts-day" className="block text-xs font-medium text-slate-600 mb-1.5">
                {t.simulation.shiftsDayLabel}
              </label>
              <select
                id="sim-shifts-day"
                value={simShiftsPerDay}
                onChange={(e) => setSimShiftsPerDay(Number(e.target.value))}
                className="w-full px-3 py-2 font-mono text-sm font-semibold rounded-lg border border-blue-200 text-slate-900 bg-white focus:outline-none focus:ring-2 focus:ring-[#005AAA]"
              >
                <option value={1}>1 {t.common.shift}</option>
                <option value={2}>2 {t.common.shifts}</option>
                <option value={3}>3 {t.common.shifts}</option>
              </select>
            </div>
          </div>
        </div>

        {/* Allocation Mode & Apply CTA */}
        <div className="pt-4 border-t border-blue-100 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div className="flex flex-wrap items-center gap-3">
            <span className="text-xs font-medium text-slate-600">{t.simulation.allocLabel}:</span>
            <div className="flex items-center gap-1 p-1 bg-blue-50/90 rounded-lg">
              {(
                [
                  { id: 'proportional', label: t.simulation.allocProp },
                  { id: 'priorityA', label: t.simulation.allocPrioA },
                  { id: 'custom', label: t.simulation.allocCustom },
                ] as { id: AllocationMode; label: string }[]
              ).map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setSimAllocMode(m.id)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                    simAllocMode === m.id
                      ? 'bg-[#005AAA] text-white shadow-sm'
                      : 'text-[#004586] hover:bg-white/70'
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>

            {simAllocMode === 'custom' && (
              <div className="flex items-center gap-2">
                <label htmlFor="sim-split-a" className="text-xs font-medium text-slate-600">
                  {t.simulation.customSplitA}
                </label>
                <input
                  id="sim-split-a"
                  type="range"
                  min={10}
                  max={90}
                  step={1}
                  value={simSplitA}
                  onChange={(e) => setSimSplitA(Number(e.target.value))}
                  className="w-28 accent-[#005AAA]"
                />
                <span className="font-mono tabular-nums text-xs font-semibold text-[#005AAA]">
                  {simSplitA}% / {(100 - simSplitA).toFixed(0)}%
                </span>
              </div>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={syncFromActive}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-blue-200 text-xs font-medium text-[#004586] hover:bg-blue-50 transition-colors whitespace-nowrap shrink-0"
            >
              <RotateCcw className="w-3.5 h-3.5 text-[#005AAA]" />
              <span>{t.simulation.resetActiveBtn}</span>
            </button>
            <button
              type="button"
              onClick={handleApplyToSystem}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#005AAA] text-white text-xs sm:text-sm font-medium hover:bg-[#004586] transition-colors whitespace-nowrap shrink-0"
            >
              {justApplied && <Check className="w-4 h-4" />}
              <span>{justApplied ? t.simulation.appliedMsg : t.simulation.applyBtn}</span>
            </button>
          </div>
        </div>
      </section>

      {/* 4-Column Simulation KPI Strip */}
      <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="rounded-xl bg-white border border-blue-100 p-5">
          <div className="text-xs font-medium text-slate-500">{t.simulation.kpiSimMp}</div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="font-mono tabular-nums text-2xl font-semibold text-[#005AAA]">
              {simResult.totalRequiredPerShift.toLocaleString()}
            </span>
            <span className="text-xs text-slate-500">{t.common.peoplePerShift}</span>
          </div>
          <div className="mt-3 pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
            <span className="text-slate-500">
              {t.simulation.kpiVsActive(
                `${deltaFromActive >= 0 ? '+' : ''}${deltaFromActive.toLocaleString()}`
              )}
            </span>
            <span className="font-mono tabular-nums font-medium text-slate-800">
              {simResult.totalRequiredDailyTotal.toLocaleString()} {t.common.peoplePerDay}
            </span>
          </div>
        </div>

        <div className="rounded-xl bg-white border border-blue-100 p-5">
          <div className="text-xs font-medium text-slate-500">{t.simulation.kpiVsOnHand}</div>
          <div className="mt-2 flex items-baseline gap-2">
            <span
              className={`font-mono tabular-nums text-2xl font-semibold ${
                simResult.totalVariancePerShift < -config.shortageThresholdPeople
                  ? 'text-red-700'
                  : simResult.totalVariancePerShift < 0
                    ? 'text-amber-700'
                    : 'text-emerald-700'
              }`}
            >
              {simResult.totalVariancePerShift >= 0 ? '+' : ''}
              {simResult.totalVariancePerShift.toLocaleString()}
            </span>
            <span className="text-xs text-slate-500">{t.common.peoplePerShift}</span>
          </div>
          <div className="mt-3 pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
            <span className="text-slate-500">{t.simulation.kpiCoverage(coveragePct.toFixed(1))}</span>
            <span className="font-mono tabular-nums font-medium text-slate-800">
              {onHand.toLocaleString()} {t.sidebar.people}
            </span>
          </div>
        </div>

        <div className="rounded-xl bg-white border border-blue-100 p-5">
          <div className="text-xs font-medium text-slate-500">{t.simulation.kpiLineSplit}</div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="font-mono tabular-nums text-2xl font-semibold text-slate-900">
              {volShareA.toFixed(1)}% / {volShareB.toFixed(1)}%
            </span>
          </div>
          <div className="mt-3 pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
            <span className="text-slate-600">
              {t.simulation.kpiMpSplit(mpShareA.toFixed(1), mpShareB.toFixed(1))}
            </span>
          </div>
        </div>

        <div className="rounded-xl bg-white border border-blue-100 p-5">
          <div className="text-xs font-medium text-slate-500">{t.simulation.kpiUtil}</div>
          <div className="mt-2 flex items-baseline gap-2">
            <span
              className={`font-mono tabular-nums text-2xl font-semibold ${
                simResult.overallUtilizationPercent > 100
                  ? 'text-red-700'
                  : simResult.overallUtilizationPercent >= config.capacityWarningPercent
                    ? 'text-amber-700'
                    : 'text-[#005AAA]'
              }`}
            >
              {simResult.overallUtilizationPercent.toFixed(1)}%
            </span>
          </div>
          <div className="mt-3 pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
            <span className="text-slate-600">
              {t.simulation.kpiMaxCap(
                simResult.combinedMaxDailyCapacity,
                Math.max(simResult.lineA.recommendedOtHours, simResult.lineB.recommendedOtHours) > 0
                  ? `OT +${Math.max(simResult.lineA.recommendedOtHours, simResult.lineB.recommendedOtHours).toFixed(1)}h`
                  : 'Normal'
              )}
            </span>
          </div>
        </div>
      </section>

      {/* Chart 1: 100% Stacked Proportion Bars (Volume, Manpower, On-Hand Coverage) */}
      <section className="rounded-xl bg-white border border-blue-100 p-5 sm:p-6 space-y-5">
        <div className="pb-3 border-b border-blue-100">
          <h3 className="font-display text-base font-semibold text-[#004586]">
            {t.simulation.barShareTitle}
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">{t.simulation.barShareDesc}</p>
        </div>

        <div className="space-y-5">
          {/* Bar 1: Production Volume Share */}
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs mb-2">
              <span className="font-semibold text-slate-800">{t.simulation.shareVolTitle}</span>
              <span className="font-mono tabular-nums text-slate-600">
                Line A: {simResult.lineA.allocatedPlan.toLocaleString()} ({volShareA.toFixed(1)}%) · Line B:{' '}
                {simResult.lineB.allocatedPlan.toLocaleString()} ({volShareB.toFixed(1)}%)
              </span>
            </div>
            <div className="h-9 w-full rounded-lg overflow-hidden flex border border-blue-100 bg-slate-100">
              <div
                style={{ width: `${Math.max(0, volShareA)}%` }}
                className="bg-[#005AAA] text-white flex items-center justify-center text-xs font-mono tabular-nums font-semibold transition-all duration-200 px-2 truncate"
              >
                {volShareA >= 12 ? `Line A · ${volShareA.toFixed(1)}%` : ''}
              </div>
              <div
                style={{ width: `${Math.max(0, volShareB)}%` }}
                className="bg-[#0EA5E9] text-white flex items-center justify-center text-xs font-mono tabular-nums font-semibold transition-all duration-200 px-2 truncate"
              >
                {volShareB >= 12 ? `Line B · ${volShareB.toFixed(1)}%` : ''}
              </div>
            </div>
          </div>

          {/* Bar 2: Manpower Allocation Share */}
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs mb-2">
              <span className="font-semibold text-slate-800">{t.simulation.shareMpTitle}</span>
              <span className="font-mono tabular-nums text-slate-600">
                Line A: {simResult.lineA.requiredPerShift.toLocaleString()} ({mpShareA.toFixed(1)}%) · Line B:{' '}
                {simResult.lineB.requiredPerShift.toLocaleString()} ({mpShareB.toFixed(1)}%)
              </span>
            </div>
            <div className="h-9 w-full rounded-lg overflow-hidden flex border border-blue-100 bg-slate-100">
              <div
                style={{ width: `${Math.max(0, mpShareA)}%` }}
                className="bg-[#004586] text-white flex items-center justify-center text-xs font-mono tabular-nums font-semibold transition-all duration-200 px-2 truncate"
              >
                {mpShareA >= 12
                  ? `Line A · ${simResult.lineA.requiredPerShift} (${mpShareA.toFixed(1)}%)`
                  : ''}
              </div>
              <div
                style={{ width: `${Math.max(0, mpShareB)}%` }}
                className="bg-[#0284C7] text-white flex items-center justify-center text-xs font-mono tabular-nums font-semibold transition-all duration-200 px-2 truncate"
              >
                {mpShareB >= 12
                  ? `Line B · ${simResult.lineB.requiredPerShift} (${mpShareB.toFixed(1)}%)`
                  : ''}
              </div>
            </div>
          </div>

          {/* Bar 3: On-Hand Headcount Coverage */}
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs mb-2">
              <span className="font-semibold text-slate-800">{t.simulation.shareCoverageTitle}</span>
              <span className="font-mono tabular-nums text-slate-600">
                {t.simulation.coverageUsed}: {simResult.totalRequiredPerShift.toLocaleString()} · On-Hand:{' '}
                {onHand.toLocaleString()} ({coveragePct.toFixed(1)}%)
              </span>
            </div>
            <div className="h-9 w-full rounded-lg overflow-hidden flex border border-blue-100 bg-slate-100">
              <div
                style={{ width: `${usedShare}%` }}
                className="bg-[#005AAA] text-white flex items-center justify-center text-xs font-mono tabular-nums font-semibold transition-all duration-200 px-2 truncate"
              >
                {usedShare >= 15
                  ? `${t.simulation.coverageUsed} · ${Math.min(onHand, simResult.totalRequiredPerShift).toLocaleString()}`
                  : ''}
              </div>
              {surplusShare > 0 && (
                <div
                  style={{ width: `${surplusShare}%` }}
                  className="bg-emerald-600 text-white flex items-center justify-center text-xs font-mono tabular-nums font-semibold transition-all duration-200 px-2 truncate"
                >
                  {surplusShare >= 8
                    ? `+${(onHand - simResult.totalRequiredPerShift).toLocaleString()} ${t.simulation.coverageSurplus}`
                    : ''}
                </div>
              )}
              {shortageShare > 0 && (
                <div
                  style={{ width: `${shortageShare}%` }}
                  className="bg-red-600 text-white flex items-center justify-center text-xs font-mono tabular-nums font-semibold transition-all duration-200 px-2 truncate"
                >
                  {shortageShare >= 8
                    ? `-${(simResult.totalRequiredPerShift - onHand).toLocaleString()} ${t.simulation.coverageShortage}`
                    : ''}
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Chart 2: Multi-Volume Scenario Stacked Vertical Bar Chart (SVG) */}
      <section className="rounded-xl bg-white border border-blue-100 p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-blue-100">
          <div>
            <h3 className="font-display text-base font-semibold text-[#004586]">
              {t.simulation.scenarioBarTitle}
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">{t.simulation.scenarioBarDesc}</p>
          </div>
          {hoveredStep && (
            <div className="font-mono tabular-nums text-xs text-[#004586] bg-blue-50 px-3 py-1.5 rounded-md">
              {hoveredStep.planVal.toLocaleString()} ({hoveredStep.multLabel}) · Total:{' '}
              {hoveredStep.totalMp.toLocaleString()} (A:{hoveredStep.lineAMp} [{hoveredStep.shareAPct.toFixed(1)}%] / B:
              {hoveredStep.lineBMp} [{hoveredStep.shareBPct.toFixed(1)}%])
            </div>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-5 text-xs text-slate-600">
          <span className="inline-flex items-center gap-2">
            <span className="w-3 h-3 rounded-xs bg-[#005AAA] inline-block" />
            <span>{t.simulation.legendLineA}</span>
          </span>
          <span className="inline-flex items-center gap-2">
            <span className="w-3 h-3 rounded-xs bg-[#0EA5E9] inline-block" />
            <span>{t.simulation.legendLineB}</span>
          </span>
          <span className="inline-flex items-center gap-2">
            <span className="w-4 h-0.5 border-t-2 border-dashed border-emerald-600 inline-block" />
            <span>{t.simulation.legendOnHand(onHand)}</span>
          </span>
          <span className="inline-flex items-center gap-2">
            <span className="w-4 h-0.5 border-t-2 border-dotted border-red-600 inline-block" />
            <span>{t.simulation.legendThreshold(thresholdLimit)}</span>
          </span>
        </div>

        <div className="w-full overflow-x-auto">
          <svg
            viewBox={`0 0 ${svgW} ${svgH}`}
            className="w-full min-w-[600px] h-auto select-none"
            role="img"
            aria-label="Production volume scenario manpower proportion bar chart"
          >
            {yTicks.map((val) => {
              const y = getY(val);
              return (
                <g key={val}>
                  <line
                    x1={padL}
                    y1={y}
                    x2={svgW - padR}
                    y2={y}
                    stroke="#E2E8F0"
                    strokeWidth="1"
                  />
                  <text
                    x={padL - 8}
                    y={y + 4}
                    textAnchor="end"
                    className="fill-slate-500 text-[11px] font-mono"
                  >
                    {val.toLocaleString()}
                  </text>
                </g>
              );
            })}

            {scenarioSteps.map((s) => {
              const cx = padL + stepWidth * s.idx + stepWidth / 2;
              const x = cx - barWidth / 2;
              const hTotal = getY(0) - getY(s.totalMp);
              const hA = getY(0) - getY(s.lineAMp);
              const hB = Math.max(0, hTotal - hA);
              const yA = getY(s.lineAMp);
              const yB = getY(s.totalMp);

              return (
                <g
                  key={s.idx}
                  onMouseEnter={() => setHoverStepIdx(s.idx)}
                  onMouseLeave={() => setHoverStepIdx(null)}
                  className="cursor-pointer"
                >
                  {s.isCurrent && (
                    <rect
                      x={x - 8}
                      y={padT - 12}
                      width={barWidth + 16}
                      height={plotH + 14}
                      rx={6}
                      fill="rgba(0, 90, 170, 0.06)"
                      stroke="#005AAA"
                      strokeWidth="1"
                      strokeDasharray="4 3"
                    />
                  )}
                  <rect
                    x={x}
                    y={yA}
                    width={barWidth}
                    height={hA}
                    fill={s.isShortageAlert ? '#B91C1C' : '#005AAA'}
                    rx={2}
                  />
                  <rect
                    x={x}
                    y={yB}
                    width={barWidth}
                    height={hB}
                    fill={s.isShortageAlert ? '#EF4444' : '#0EA5E9'}
                    rx={2}
                  />
                  {/* Percentage Labels inside stacked segments */}
                  {hA >= 22 && (
                    <text
                      x={cx}
                      y={yA + hA / 2 + 4}
                      textAnchor="middle"
                      className="fill-white text-[11px] font-mono font-semibold"
                    >
                      {s.shareAPct.toFixed(0)}%
                    </text>
                  )}
                  {hB >= 22 && (
                    <text
                      x={cx}
                      y={yB + hB / 2 + 4}
                      textAnchor="middle"
                      className="fill-white text-[11px] font-mono font-semibold"
                    >
                      {s.shareBPct.toFixed(0)}%
                    </text>
                  )}
                  {/* Total headcount label above bar */}
                  <text
                    x={cx}
                    y={Math.max(16, yB - 7)}
                    textAnchor="middle"
                    className={`text-[11px] font-mono font-bold ${
                      s.isCurrent ? 'fill-[#005AAA]' : 'fill-slate-700'
                    }`}
                  >
                    {s.totalMp.toLocaleString()}
                  </text>
                  {/* X-axis plan & step label */}
                  <text
                    x={cx}
                    y={svgH - 22}
                    textAnchor="middle"
                    className={`text-[11px] font-mono font-semibold ${
                      s.isCurrent ? 'fill-[#005AAA]' : 'fill-slate-700'
                    }`}
                  >
                    {s.planVal.toLocaleString()}
                  </text>
                  <text
                    x={cx}
                    y={svgH - 7}
                    textAnchor="middle"
                    className="fill-slate-500 text-[10px] font-sans"
                  >
                    {s.multLabel}
                  </text>
                </g>
              );
            })}

            <line
              x1={padL}
              y1={getY(onHand)}
              x2={svgW - padR}
              y2={getY(onHand)}
              stroke="#16A34A"
              strokeWidth="1.75"
              strokeDasharray="6 4"
            />
            <line
              x1={padL}
              y1={getY(thresholdLimit)}
              x2={svgW - padR}
              y2={getY(thresholdLimit)}
              stroke="#DC2626"
              strokeWidth="1.5"
              strokeDasharray="3 3"
            />
          </svg>
        </div>
      </section>

      {/* Chart 3: Mix-Model Volume Share vs CT-Weighted Manpower Share Horizontal Bar Chart */}
      <section className="rounded-xl bg-white border border-blue-100 p-5 sm:p-6 space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 pb-4 border-b border-blue-100">
          <div>
            <h3 className="font-display text-base font-semibold text-[#004586]">
              {t.simulation.mixBarTitle}
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">{t.simulation.mixBarDesc}</p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center gap-1 p-1 bg-blue-50/90 rounded-lg">
              <button
                type="button"
                onClick={() => setMixLineTab('unified')}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                  mixLineTab === 'unified'
                    ? 'bg-[#005AAA] text-white shadow-sm'
                    : 'text-[#004586] hover:bg-white/70'
                }`}
              >
                {t.simulation.tabUnifiedB}
              </button>
              <button
                type="button"
                onClick={() => setMixLineTab('lineA')}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                  mixLineTab === 'lineA'
                    ? 'bg-[#005AAA] text-white shadow-sm'
                    : 'text-[#004586] hover:bg-white/70'
                }`}
              >
                {t.simulation.tabLineA}
              </button>
            </div>

            <div className="flex items-center gap-1 p-1 bg-blue-50/90 rounded-lg">
              {(['w1', 'w2', 'w3', 'w4'] as WeekKey[]).map((wk) => (
                <button
                  key={wk}
                  type="button"
                  onClick={() => setMixWeek(wk)}
                  className={`px-2.5 py-1.5 text-xs font-mono font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 ${
                    mixWeek === wk
                      ? 'bg-white text-[#005AAA] shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {wk.toUpperCase()}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-5 text-xs text-slate-600">
          <span className="inline-flex items-center gap-2">
            <span className="w-3 h-3 rounded-xs bg-[#0EA5E9] inline-block" />
            <span>{t.simulation.volShareLabel}</span>
          </span>
          <span className="inline-flex items-center gap-2">
            <span className="w-3 h-3 rounded-xs bg-[#005AAA] inline-block" />
            <span>{t.simulation.mpShareLabel}</span>
          </span>
          <span className="inline-flex items-center gap-2">
            <span className="w-3 h-3 rounded-xs bg-amber-600 inline-block" />
            <span>{t.simulation.highCtFlag}</span>
          </span>
        </div>

        <div className="space-y-4">
          {mixModelBars.map((row) => {
            const maxBar = Math.max(row.volPct, row.mpPct, 1);
            const scaleMax = Math.max(
              ...mixModelBars.map((r) => Math.max(r.volPct, r.mpPct)),
              30
            );
            const volW = (row.volPct / scaleMax) * 100;
            const mpW = (row.mpPct / scaleMax) * 100;

            return (
              <div key={row.id} className="space-y-1.5 pb-3 border-b border-slate-100 last:border-b-0 last:pb-0">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-slate-900">{row.modelName}</span>
                    <span className="font-mono text-slate-500">
                      · CT {row.ctSec.toFixed(1)}s · {row.qty.toLocaleString()} {t.sidebar.units}
                    </span>
                    {row.isHighCtIntensive && (
                      <span className="font-medium text-amber-700">· {t.simulation.highCtFlag}</span>
                    )}
                  </div>
                  <div className="font-mono tabular-nums text-slate-700">
                    Vol <span className="font-semibold text-[#0284C7]">{row.volPct.toFixed(1)}%</span> · MP{' '}
                    <span
                      className={`font-semibold ${
                        row.isHighCtIntensive ? 'text-amber-700' : 'text-[#005AAA]'
                      }`}
                    >
                      {row.mpPct.toFixed(1)}% ({row.estPeople.toLocaleString()} {t.sidebar.people})
                    </span>
                  </div>
                </div>

                {/* Dual Proportion Bars */}
                <div className="space-y-1">
                  <div className="h-2.5 w-full rounded-full bg-slate-100 overflow-hidden">
                    <div
                      style={{ width: `${Math.min(100, Math.max(0.8, volW))}%` }}
                      className="h-full bg-[#0EA5E9] rounded-full transition-all duration-200"
                      title={`${t.simulation.volShareLabel}: ${row.volPct.toFixed(1)}%`}
                    />
                  </div>
                  <div className="h-3 w-full rounded-full bg-slate-100 overflow-hidden">
                    <div
                      style={{ width: `${Math.min(100, Math.max(0.8, maxBar > 0 ? mpW : 0))}%` }}
                      className={`h-full rounded-full transition-all duration-200 ${
                        row.isHighCtIntensive ? 'bg-amber-600' : 'bg-[#005AAA]'
                      }`}
                      title={`${t.simulation.mpShareLabel}: ${row.mpPct.toFixed(1)}%`}
                    />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Chart 4: Station / Process STD Proportion Horizontal Bar Chart */}
      <section className="rounded-xl bg-white border border-blue-100 p-5 sm:p-6 space-y-4">
        <div className="pb-3 border-b border-blue-100">
          <h3 className="font-display text-base font-semibold text-[#004586]">
            {t.simulation.stationBarTitle}
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">{t.simulation.stationBarDesc}</p>
        </div>

        <div className="space-y-3">
          {stationBars.map((st) => {
            const barPct = (st.sharePct / maxStationShare) * 100;
            const aPart = st.total > 0 ? (st.aPeople / st.total) * 100 : 50;
            const bPart = 100 - aPart;
            return (
              <div key={st.group} className="grid grid-cols-1 md:grid-cols-12 gap-2 md:gap-4 items-center">
                <div className="md:col-span-3 text-xs font-semibold text-slate-800 truncate">
                  {st.group}
                </div>
                <div className="md:col-span-6">
                  <div className="h-5 w-full rounded-md bg-slate-100 overflow-hidden">
                    <div
                      style={{ width: `${Math.max(4, barPct)}%` }}
                      className="h-full flex overflow-hidden rounded-md transition-all duration-200"
                    >
                      {st.aPeople > 0 && (
                        <div style={{ width: `${aPart}%` }} className="bg-[#005AAA] h-full" />
                      )}
                      {st.bPeople > 0 && (
                        <div style={{ width: `${bPart}%` }} className="bg-[#0EA5E9] h-full" />
                      )}
                    </div>
                  </div>
                </div>
                <div className="md:col-span-3 text-right font-mono tabular-nums text-xs text-slate-700">
                  <span className="font-semibold text-[#005AAA]">{st.total.toLocaleString()}</span>{' '}
                  {t.sidebar.people}{' '}
                  <span className="text-slate-500">
                    ({st.sharePct.toFixed(1)}% · A:{st.aPeople} / B:{st.bPeople})
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};
