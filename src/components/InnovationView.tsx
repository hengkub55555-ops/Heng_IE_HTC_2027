import React, { useMemo, useState } from 'react';
import { ArrowRight, CheckCircle2, Gauge, RefreshCw, SlidersHorizontal, TrendingUp } from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext';
import { FactoryCalculationResult, IEConfig, StdManpowerData } from '../types/manpower';
import { computeYamazumiStations, solveOptimalLineBalance } from '../utils/ieCalculator';

interface InnovationViewProps {
  config: IEConfig;
  result: FactoryCalculationResult;
  stdManpower: StdManpowerData;
  onUpdateConfig: (updater: (prev: IEConfig) => IEConfig) => void;
}

export const InnovationView: React.FC<InnovationViewProps> = ({
  config,
  result,
  stdManpower,
  onUpdateConfig,
}) => {
  const { t } = useLanguage();
  const [appliedBanner, setAppliedBanner] = useState(false);

  // Goal-Seek independent line states (seeded from live result, editable for What-If)
  const [gsPlanA, setGsPlanA] = useState<number>(result.lineA.allocatedPlan);
  const [gsHeadsA, setGsHeadsA] = useState<number>(result.lineA.actualOnHandPerShift);
  const [gsPlanB, setGsPlanB] = useState<number>(result.lineB.allocatedPlan);
  const [gsHeadsB, setGsHeadsB] = useState<number>(result.lineB.actualOnHandPerShift);

  // Yamazumi analyzer state
  const [yamazumiTab, setYamazumiTab] = useState<'lineA' | 'lineB'>('lineA');
  const [ctOverridesA, setCtOverridesA] = useState<Record<string, number>>({});
  const [ctOverridesB, setCtOverridesB] = useState<Record<string, number>>({});

  // Kaizen ROI state
  const [kaizenTarget, setKaizenTarget] = useState<'lineA' | 'lineB'>('lineA');
  const [ctCutPct, setCtCutPct] = useState<number>(8);
  const [lossCutPct, setLossCutPct] = useState<number>(5);

  const balanceSolution = useMemo(() => solveOptimalLineBalance(config), [config]);

  const activeYamazumiOverrides = yamazumiTab === 'lineA' ? ctOverridesA : ctOverridesB;
  const setActiveYamazumiOverrides =
    yamazumiTab === 'lineA' ? setCtOverridesA : setCtOverridesB;

  const yamazumi = useMemo(
    () =>
      computeYamazumiStations(
        stdManpower[yamazumiTab],
        result[yamazumiTab],
        yamazumiTab,
        activeYamazumiOverrides
      ),
    [stdManpower, result, yamazumiTab, activeYamazumiOverrides]
  );

  const currentSplitA =
    config.productionPlan > 0
      ? (result.lineA.allocatedPlan / config.productionPlan) * 100
      : 58.9;

  const handleApplyOptimalBalance = () => {
    onUpdateConfig((prev) => ({
      ...prev,
      allocationMode: 'custom',
      customSplitRatioA: balanceSolution.bestRatioA,
    }));
    setAppliedBanner(true);
    window.setTimeout(() => setAppliedBanner(false), 3000);
  };

  // Closed-form Goal-Seek solver helper
  const computeGoalSeek = (
    lineKey: 'lineA' | 'lineB',
    targetPlan: number,
    heads: number
  ) => {
    const lineCfg = config[lineKey];
    const lineRes = result[lineKey];
    const totalHours = result.totalProductionHours;
    const shifts = Math.max(1, config.shiftsPerDay);
    const sparePct = Math.max(0, lineCfg.spareBufferPercent ?? 0);
    const absentPct = Math.max(0, lineCfg.absenteeismPercent ?? 0);
    const bufferMult = 1 + (sparePct + absentPct) / 100;
    const directHeads = heads / bufferMult;

    const lineUpph = lineRes.lineUpphTarget;
    const breakEvenEff =
      targetPlan <= 0
        ? 0
        : directHeads > 0 && lineUpph > 0 && totalHours > 0
          ? (targetPlan * 100) / (directHeads * lineUpph * totalHours)
          : 999;

    const maxNoOtByHeadcount = Math.round(
      directHeads * lineRes.effectiveUpph * totalHours
    );
    const maxNoOt = Math.min(lineRes.maxDailyCapacity, maxNoOtByHeadcount);

    const otByMachine =
      targetPlan > lineRes.maxDailyCapacity && lineRes.effectiveUph > 0
        ? (targetPlan - lineRes.maxDailyCapacity) / (lineRes.effectiveUph * shifts)
        : 0;
    const otByHeads =
      targetPlan > maxNoOtByHeadcount && directHeads > 0 && lineRes.effectiveUpph > 0
        ? (targetPlan - maxNoOtByHeadcount) /
          (directHeads * lineRes.effectiveUpph * shifts)
        : 0;
    const otHoursPerShift = Math.max(0, otByMachine, otByHeads);
    const targetTtSec = targetPlan > 0 ? (totalHours * 3600) / targetPlan : 0;

    return {
      breakEvenEff,
      maxNoOt,
      otHoursPerShift,
      targetTtSec,
    };
  };

  const gsA = computeGoalSeek('lineA', gsPlanA, gsHeadsA);
  const gsB = computeGoalSeek('lineB', gsPlanB, gsHeadsB);

  const handleAutoRebalanceYamazumi = () => {
    const targetCt = Math.min(yamazumi.taktTimeSec * 0.91, yamazumi.avgStationCtSec * 1.03);
    const nextOverrides: Record<string, number> = {};
    yamazumi.stations.forEach((st) => {
      const smoothed =
        st.estimatedStationCtSec > targetCt
          ? targetCt
          : Math.min(targetCt, st.estimatedStationCtSec * 1.04);
      nextOverrides[st.no || st.id] = Number(smoothed.toFixed(2));
    });
    setActiveYamazumiOverrides(nextOverrides);
  };

  // Kaizen ROI calculation
  const kaizenLine = result[kaizenTarget];
  const combinedGainFactor = 1 + (ctCutPct * 0.75 + lossCutPct * 0.55) / 100;
  const newUpph = kaizenLine.effectiveUpph * combinedGainFactor;
  const newExactHeads =
    newUpph > 0 && result.totalProductionHours > 0
      ? kaizenLine.allocatedPlan / (newUpph * result.totalProductionHours)
      : kaizenLine.exactRequiredPerShift;
  const savedHeadsPerShift = Math.max(0, kaizenLine.exactRequiredPerShift - newExactHeads);
  const savedHeadsDaily = savedHeadsPerShift * config.shiftsPerDay;
  const extraUnitsPerDay = Math.round(kaizenLine.maxDailyCapacity * (ctCutPct / 100));
  const monthlyHoursSaved = savedHeadsDaily * config.shiftHours * 26;

  const yamazumiMaxChartSec = Math.max(
    yamazumi.taktTimeSec * 1.18,
    yamazumi.bottleneckCtSec * 1.1,
    10
  );

  return (
    <div className="space-y-6">
      {/* Header Summary Bar */}
      <section className="rounded-xl bg-white border border-blue-100 p-5 sm:p-6">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div>
            <h2 className="font-display text-base font-semibold text-[#004586]">
              {t.innovation.title}
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">{t.innovation.subtitle}</p>
          </div>
          {appliedBanner && (
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 whitespace-nowrap shrink-0">
              <CheckCircle2 className="w-4 h-4" />
              <span>{t.innovation.appliedOptimalMsg}</span>
            </div>
          )}
        </div>
      </section>

      {/* 1. Auto Line-Balancer & Cross-Line Floating Operator Solver */}
      <section className="rounded-xl bg-white border border-blue-100 p-5 sm:p-6 space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3 pb-4 border-b border-blue-100">
          <div>
            <h3 className="font-display text-base font-semibold text-[#004586]">
              {t.innovation.balancerTitle}
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">{t.innovation.balancerDesc}</p>
          </div>
          <button
            type="button"
            onClick={handleApplyOptimalBalance}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold bg-[#005AAA] text-white hover:bg-[#004586] transition-colors whitespace-nowrap shrink-0 self-start lg:self-auto"
          >
            <SlidersHorizontal className="w-3.5 h-3.5" />
            <span>{t.innovation.applyOptimalBtn}</span>
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-blue-100">
          <div className="py-3 md:py-0 md:pr-5">
            <div className="text-xs text-slate-500">{t.innovation.currentSplitLabel}</div>
            <div className="mt-1.5 font-mono tabular-nums text-lg font-semibold text-slate-900">
              A {currentSplitA.toFixed(1)}% · B {(100 - currentSplitA).toFixed(1)}%
            </div>
            <div className="mt-1 text-xs font-mono tabular-nums text-slate-500">
              A {result.lineA.allocatedPlan.toLocaleString()} ({result.lineA.utilizationPercent.toFixed(1)}%) · B{' '}
              {result.lineB.allocatedPlan.toLocaleString()} ({result.lineB.utilizationPercent.toFixed(1)}%)
            </div>
          </div>

          <div className="py-3 md:py-0 md:px-5">
            <div className="text-xs text-slate-500">{t.innovation.optimalSplitLabel}</div>
            <div className="mt-1.5 font-mono tabular-nums text-lg font-semibold text-[#005AAA]">
              A {balanceSolution.bestRatioA.toFixed(1)}% · B{' '}
              {(100 - balanceSolution.bestRatioA).toFixed(1)}%
            </div>
            <div className="mt-1 text-xs font-mono tabular-nums text-emerald-700 font-medium">
              {t.innovation.shortageSaved(balanceSolution.shortageSavedPerShift)} ·{' '}
              {t.innovation.utilBalanceGain(
                balanceSolution.utilGapBefore.toFixed(1),
                balanceSolution.utilGapAfter.toFixed(1)
              )}
            </div>
          </div>

          <div className="py-3 md:py-0 md:pl-5">
            <div className="text-xs text-slate-500">{t.innovation.transferTitle}</div>
            <div className="mt-1.5 text-sm font-semibold text-[#004586] font-mono tabular-nums">
              {result.crossLineTransferablePeople > 0
                ? t.innovation.transferReady(
                    result.crossLineTransferablePeople,
                    result.crossLineTransferDirection === 'AtoB' ? 'Line A' : 'Line B',
                    result.crossLineTransferDirection === 'AtoB' ? 'Line B' : 'Line A',
                    result.netShortageAfterTransferPerShift
                  )
                : t.innovation.transferNone}
            </div>
          </div>
        </div>
      </section>

      {/* 2. Closed-Form Goal-Seek Solver (Line A & Line B Separately) */}
      <section className="rounded-xl bg-white border border-blue-100 p-5 sm:p-6 space-y-5">
        <div className="pb-4 border-b border-blue-100">
          <h3 className="font-display text-base font-semibold text-[#004586]">
            {t.innovation.goalSeekTitle}
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">{t.innovation.goalSeekDesc}</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 divide-y lg:divide-y-0 lg:divide-x divide-blue-100 gap-6 lg:gap-0">
          {[
            {
              key: 'lineA' as const,
              title: config.lineA.name,
              color: 'text-[#005AAA]',
              plan: gsPlanA,
              setPlan: setGsPlanA,
              heads: gsHeadsA,
              setHeads: setGsHeadsA,
              solved: gsA,
            },
            {
              key: 'lineB' as const,
              title: config.lineB.name,
              color: 'text-[#0284C7]',
              plan: gsPlanB,
              setPlan: setGsPlanB,
              heads: gsHeadsB,
              setHeads: setGsHeadsB,
              solved: gsB,
            },
          ].map((item, idx) => (
            <div
              key={item.key}
              className={`space-y-4 ${idx === 0 ? 'lg:pr-6' : 'pt-5 lg:pt-0 lg:pl-6'}`}
            >
              <div className="flex items-center justify-between gap-2">
                <h4 className={`font-display text-sm font-semibold ${item.color}`}>
                  {item.title} · {result[item.key].nominalUph} UPH
                </h4>
                <button
                  type="button"
                  onClick={() => {
                    const clampedEff = Math.min(
                      130,
                      Math.max(50, Number(item.solved.breakEvenEff.toFixed(1)))
                    );
                    onUpdateConfig((prev) => ({
                      ...prev,
                      [item.key]: { ...prev[item.key], efficiency: clampedEff },
                    }));
                  }}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#005AAA] hover:underline whitespace-nowrap shrink-0"
                >
                  <span>{t.innovation.gsApplyEffBtn}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs text-slate-600 mb-1">
                    {t.innovation.gsTargetUnits}
                  </label>
                  <input
                    type="number"
                    min={100}
                    max={10000}
                    step={20}
                    value={item.plan}
                    onChange={(e) => item.setPlan(Math.max(0, Number(e.target.value) || 0))}
                    className="w-full px-3 py-1.5 text-right font-mono tabular-nums text-sm font-semibold rounded-lg border border-blue-200 text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#005AAA]"
                  />
                </div>
                <div>
                  <label className="block text-xs text-slate-600 mb-1">
                    {t.innovation.gsAvailableHeads}
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={2500}
                    step={1}
                    value={item.heads}
                    onChange={(e) => item.setHeads(Math.max(1, Number(e.target.value) || 1))}
                    className="w-full px-3 py-1.5 text-right font-mono tabular-nums text-sm font-semibold rounded-lg border border-blue-200 text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#005AAA]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-x-6 gap-y-2.5 pt-2 border-t border-slate-100 text-xs">
                <div className="flex justify-between">
                  <span className="text-slate-500">{t.innovation.gsBreakEvenEff}</span>
                  <span
                    className={`font-mono tabular-nums font-semibold ${
                      item.solved.breakEvenEff > 105 ? 'text-red-700' : 'text-[#005AAA]'
                    }`}
                  >
                    {item.solved.breakEvenEff.toFixed(2)}%
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">{t.innovation.gsMaxNoOt}</span>
                  <span className="font-mono tabular-nums font-semibold text-slate-900">
                    {item.solved.maxNoOt.toLocaleString()} {t.sidebar.units}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">{t.innovation.gsRequiredOt}</span>
                  <span
                    className={`font-mono tabular-nums font-semibold ${
                      item.solved.otHoursPerShift > 0 ? 'text-amber-700' : 'text-emerald-700'
                    }`}
                  >
                    {item.solved.otHoursPerShift.toFixed(2)} {t.common.hours}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">{t.innovation.gsTargetTt}</span>
                  <span className="font-mono tabular-nums font-semibold text-slate-900">
                    {item.solved.targetTtSec.toFixed(2)}s
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 3. Yamazumi Line-Balancing & Bottleneck Analyzer */}
      <section className="rounded-xl bg-white border border-blue-100 p-5 sm:p-6 space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3 pb-4 border-b border-blue-100">
          <div>
            <h3 className="font-display text-base font-semibold text-[#004586]">
              {t.innovation.yamazumiTitle}
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">{t.innovation.yamazumiDesc}</p>
          </div>
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <div className="flex items-center gap-1 p-1 bg-blue-50/90 rounded-lg">
              <button
                type="button"
                onClick={() => setYamazumiTab('lineA')}
                className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 ${
                  yamazumiTab === 'lineA'
                    ? 'bg-[#005AAA] text-white shadow-sm'
                    : 'text-[#004586] hover:bg-white/70'
                }`}
              >
                {t.innovation.yamazumiLineA}
              </button>
              <button
                type="button"
                onClick={() => setYamazumiTab('lineB')}
                className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 ${
                  yamazumiTab === 'lineB'
                    ? 'bg-[#0284C7] text-white shadow-sm'
                    : 'text-[#004586] hover:bg-white/70'
                }`}
              >
                {t.innovation.yamazumiLineB}
              </button>
            </div>
            <button
              type="button"
              onClick={handleAutoRebalanceYamazumi}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-[#005AAA] text-white hover:bg-[#004586] transition-colors whitespace-nowrap shrink-0"
            >
              <Gauge className="w-3.5 h-3.5" />
              <span>{t.innovation.yamazumiRebalanceBtn}</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveYamazumiOverrides({})}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-blue-200 text-xs font-medium text-[#004586] hover:bg-blue-50 transition-colors whitespace-nowrap shrink-0"
            >
              <RefreshCw className="w-3.5 h-3.5 text-[#005AAA]" />
              <span>{t.innovation.yamazumiResetCtBtn}</span>
            </button>
          </div>
        </div>

        {/* Balance Efficiency Metrics Strip */}
        <div className="grid grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 lg:divide-x divide-blue-100 border-b border-blue-100 pb-4">
          <div className="py-2 lg:py-0 lg:pr-5">
            <div className="text-xs text-slate-500">{t.innovation.yamazumiBalanceEff}</div>
            <div className="mt-1 font-mono tabular-nums text-xl font-semibold text-[#005AAA]">
              {yamazumi.lineBalanceEffPercent.toFixed(1)}%
            </div>
          </div>
          <div className="py-2 lg:py-0 lg:px-5">
            <div className="text-xs text-slate-500">{t.innovation.yamazumiBalanceLoss}</div>
            <div
              className={`mt-1 font-mono tabular-nums text-xl font-semibold ${
                yamazumi.balanceLossPercent > 12 ? 'text-amber-700' : 'text-emerald-700'
              }`}
            >
              {yamazumi.balanceLossPercent.toFixed(1)}%
            </div>
          </div>
          <div className="py-2 lg:py-0 lg:px-5">
            <div className="text-xs text-slate-500">{t.innovation.yamazumiBottleneck}</div>
            <div className="mt-1 text-sm font-semibold text-red-700 truncate">
              {yamazumi.bottleneckStation} ({yamazumi.bottleneckCtSec.toFixed(1)}s)
            </div>
          </div>
          <div className="py-2 lg:py-0 lg:pl-5">
            <div className="text-xs text-slate-500">{t.innovation.yamazumiMinStations}</div>
            <div className="mt-1 font-mono tabular-nums text-xl font-semibold text-slate-900">
              {yamazumi.theoreticalMinStations} / {yamazumi.stations.length}
            </div>
          </div>
        </div>

        {/* Yamazumi Vertical Bar Chart with Takt Reference Line */}
        <div className="relative pt-6 pb-2">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-3 text-xs text-slate-600">
            <span className="font-medium">{t.innovation.yamazumiAdjustHint}</span>
            <div className="flex flex-wrap items-center gap-4">
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-sm bg-red-600 inline-block" />
                {t.innovation.statusBottleneck}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-sm bg-[#005AAA] inline-block" />
                {t.innovation.statusBalanced}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-sm bg-sky-500 inline-block" />
                {t.innovation.statusUnderload}
              </span>
            </div>
          </div>

          <div className="relative h-64 border-b border-l border-blue-200 px-3 pt-4 flex items-end gap-2 sm:gap-4">
            {/* Takt Time Horizontal Dashed Line */}
            <div
              className="absolute left-0 right-0 border-t-2 border-dashed border-amber-500 pointer-events-none z-10 flex justify-end"
              style={{
                bottom: `${Math.min(95, (yamazumi.taktTimeSec / yamazumiMaxChartSec) * 100)}%`,
              }}
            >
              <span className=" -mt-5 mr-2 px-1.5 py-0.5 text-[11px] font-mono tabular-nums font-semibold bg-amber-50 text-amber-800 rounded">
                {t.innovation.yamazumiTaktLine(yamazumi.taktTimeSec.toFixed(1))}
              </span>
            </div>

            {yamazumi.stations.map((st) => {
              const barPct = Math.min(
                98,
                (st.estimatedStationCtSec / yamazumiMaxChartSec) * 100
              );
              const barColor =
                st.status === 'bottleneck'
                  ? 'bg-red-600'
                  : st.status === 'underload'
                    ? 'bg-sky-500'
                    : 'bg-[#005AAA]';

              return (
                <div
                  key={st.id}
                  className="flex-1 min-w-0 h-full flex flex-col justify-end items-center group"
                >
                  <div className="text-[11px] font-mono tabular-nums font-semibold text-slate-700 mb-1">
                    {st.estimatedStationCtSec.toFixed(1)}s
                  </div>
                  <div
                    className={`w-full max-w-[54px] rounded-t-md transition-all duration-200 ${barColor}`}
                    style={{ height: `${barPct}%` }}
                    title={`${st.stationName}: ${st.estimatedStationCtSec.toFixed(1)}s (${st.loadPercentOfTakt.toFixed(0)}% TT)`}
                  />
                </div>
              );
            })}
          </div>

          {/* Station Labels & Inline CT Adjusters */}
          <div className="mt-3 grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-2.5">
            {yamazumi.stations.map((st) => (
              <div
                key={st.id}
                className="rounded-lg border border-blue-100 bg-[#F7FAFF] p-2.5 text-xs space-y-1.5"
              >
                <div className="font-semibold text-[#004586] truncate" title={st.stationName}>
                  {st.no}. {st.stationName}
                </div>
                <div className="flex justify-between font-mono tabular-nums text-[11px] text-slate-500">
                  <span>STD {st.stdOperators}</span>
                  <span>{st.loadPercentOfTakt.toFixed(0)}% TT</span>
                </div>
                <input
                  type="number"
                  min={5}
                  max={60}
                  step={0.5}
                  value={Number(st.estimatedStationCtSec.toFixed(1))}
                  onChange={(e) => {
                    const val = Math.max(5, Math.min(60, Number(e.target.value) || 5));
                    setActiveYamazumiOverrides((prev) => ({
                      ...prev,
                      [st.no || st.id]: val,
                    }));
                  }}
                  aria-label={`${st.stationName} CT`}
                  className="w-full px-2 py-1 text-right font-mono tabular-nums text-xs font-semibold rounded border border-blue-200 bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#005AAA]"
                />
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 4. Kaizen ROI & Efficiency Uplift Simulator */}
      <section className="rounded-xl bg-white border border-blue-100 p-5 sm:p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pb-4 border-b border-blue-100">
          <div>
            <h3 className="font-display text-base font-semibold text-[#004586] flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-[#005AAA]" />
              <span>{t.innovation.kaizenTitle}</span>
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">{t.innovation.kaizenDesc}</p>
          </div>
          <div className="flex items-center gap-1 p-1 bg-blue-50/90 rounded-lg self-start">
            <button
              type="button"
              onClick={() => setKaizenTarget('lineA')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 ${
                kaizenTarget === 'lineA'
                  ? 'bg-[#005AAA] text-white shadow-sm'
                  : 'text-[#004586] hover:bg-white/70'
              }`}
            >
              {config.lineA.name}
            </button>
            <button
              type="button"
              onClick={() => setKaizenTarget('lineB')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 ${
                kaizenTarget === 'lineB'
                  ? 'bg-[#0284C7] text-white shadow-sm'
                  : 'text-[#004586] hover:bg-white/70'
              }`}
            >
              {config.lineB.name}
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-2">
            <div className="flex items-center justify-between text-sm">
              <span className="font-medium text-slate-700">{t.innovation.kaizenCtCutLabel}</span>
              <span className="font-mono tabular-nums font-semibold text-[#005AAA]">
                −{ctCutPct}%
              </span>
            </div>
            <input
              type="range"
              min={0}
              max={25}
              step={1}
              value={ctCutPct}
              onChange={(e) => setCtCutPct(Number(e.target.value))}
              aria-label={t.innovation.kaizenCtCutLabel}
              className="w-full accent-[#005AAA] cursor-pointer"
            />
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between text-sm">
              <span className="font-medium text-slate-700">{t.innovation.kaizenLossCutLabel}</span>
              <span className="font-mono tabular-nums font-semibold text-[#0284C7]">
                −{lossCutPct}%
              </span>
            </div>
            <input
              type="range"
              min={0}
              max={15}
              step={1}
              value={lossCutPct}
              onChange={(e) => setLossCutPct(Number(e.target.value))}
              aria-label={t.innovation.kaizenLossCutLabel}
              className="w-full accent-[#0284C7] cursor-pointer"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 lg:divide-x divide-blue-100 pt-2 border-t border-blue-100">
          <div className="py-2 lg:py-0 lg:pr-5">
            <div className="text-xs text-slate-500">{t.innovation.kaizenSavedHeads}</div>
            <div className="mt-1 font-mono tabular-nums text-xl font-semibold text-emerald-700">
              {savedHeadsPerShift.toFixed(1)} {t.common.peoplePerShift}
            </div>
            <div className="text-xs font-mono tabular-nums text-slate-500 mt-0.5">
              {savedHeadsDaily.toFixed(1)} {t.common.peoplePerDay}
            </div>
          </div>
          <div className="py-2 lg:py-0 lg:px-5">
            <div className="text-xs text-slate-500">{t.innovation.kaizenExtraUnits}</div>
            <div className="mt-1 font-mono tabular-nums text-xl font-semibold text-[#005AAA]">
              +{extraUnitsPerDay.toLocaleString()} {t.common.unitsPerDay}
            </div>
          </div>
          <div className="py-2 lg:py-0 lg:px-5">
            <div className="text-xs text-slate-500">{t.innovation.kaizenNewUpph}</div>
            <div className="mt-1 font-mono tabular-nums text-xl font-semibold text-slate-900">
              {newUpph.toFixed(3)}
            </div>
            <div className="text-xs font-mono tabular-nums text-slate-500 mt-0.5">
              Base {kaizenLine.effectiveUpph.toFixed(3)}
            </div>
          </div>
          <div className="py-2 lg:py-0 lg:pl-5">
            <div className="text-xs text-slate-500">{t.innovation.kaizenMonthlyHours}</div>
            <div className="mt-1 font-mono tabular-nums text-xl font-semibold text-[#0284C7]">
              {Math.round(monthlyHoursSaved).toLocaleString()} {t.common.hours}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
