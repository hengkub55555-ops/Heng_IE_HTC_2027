import React from 'react';
import { useLanguage } from '../i18n/LanguageContext';
import { AllocationMode, FactoryCalculationResult, IEConfig, LineCalculationResult } from '../types/manpower';

interface LineManagementViewProps {
  config: IEConfig;
  result: FactoryCalculationResult;
  onUpdateConfig: (updater: (prev: IEConfig) => IEConfig) => void;
}

const EFF_PRESETS = [80, 85, 90, 95, 100, 105];
const SENSITIVITY_STEPS = [75, 80, 85, 90, 95, 100, 105, 110];

export const LineManagementView: React.FC<LineManagementViewProps> = ({
  config,
  result,
  onUpdateConfig,
}) => {
  const { t } = useLanguage();

  const renderLinePanel = (
    lineKey: 'lineA' | 'lineB',
    calc: LineCalculationResult
  ) => {
    const lineCfg = config[lineKey];
    const currentLineUpph = lineCfg.upphTarget ?? config.upphTarget;
    const currentSpare = lineCfg.spareBufferPercent ?? 0;
    const currentAbsent = lineCfg.absenteeismPercent ?? 0;

    return (
      <div className="rounded-xl bg-white border border-blue-100 p-5 sm:p-6 space-y-5">
        <div className="flex items-start justify-between gap-4 pb-4 border-b border-blue-100">
          <div>
            <h3 className="font-display text-lg font-semibold text-[#004586]">{lineCfg.name}</h3>
            <p className="text-xs text-slate-500 mt-0.5 font-mono tabular-nums">
              Nominal {lineCfg.nominalUph} UPH · Nominal CT {calc.nominalCycleTimeSec.toFixed(2)}s · UPPH {calc.lineUpphTarget.toFixed(3)}
            </p>
          </div>
          <div className="text-right">
            <div className="text-xs text-slate-500">{t.lines.optimalLabel}</div>
            <div className="font-mono tabular-nums text-xl font-semibold text-[#005AAA]">
              {calc.requiredPerShift.toLocaleString()} {t.common.peoplePerShift}
            </div>
            <div className="text-xs font-mono tabular-nums text-slate-500 mt-0.5">
              {calc.exactRequiredPerShift.toFixed(2)} · {t.lines.directPlusBuffer(calc.directRequiredPerShift, calc.spareBufferPeoplePerShift)}
            </div>
          </div>
        </div>

        {/* Efficiency Slider & Input */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <label htmlFor={`eff-input-${lineKey}`} className="text-sm font-medium text-slate-700">
              {t.lines.effInputLabel}
            </label>
            <div className="flex items-center gap-1.5">
              <input
                id={`eff-input-${lineKey}`}
                type="number"
                min={50}
                max={130}
                step={0.5}
                value={lineCfg.efficiency}
                onChange={(e) => {
                  const val = Math.min(130, Math.max(50, Number(e.target.value) || 50));
                  onUpdateConfig((prev) => ({
                    ...prev,
                    [lineKey]: { ...prev[lineKey], efficiency: val },
                  }));
                }}
                className="w-20 px-2.5 py-1.5 text-right font-mono tabular-nums text-sm font-semibold rounded-lg border border-blue-200 text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#005AAA]"
              />
              <span className="text-xs text-slate-500">%</span>
            </div>
          </div>

          <input
            type="range"
            min={50}
            max={120}
            step={1}
            value={Math.min(120, Math.max(50, lineCfg.efficiency))}
            onChange={(e) => {
              const val = Number(e.target.value);
              onUpdateConfig((prev) => ({
                ...prev,
                [lineKey]: { ...prev[lineKey], efficiency: val },
              }));
            }}
            aria-label={`${lineCfg.name} efficiency slider`}
            className="w-full accent-[#005AAA] cursor-pointer"
          />

          <div className="flex flex-wrap gap-1.5">
            {EFF_PRESETS.map((preset) => (
              <button
                key={preset}
                type="button"
                onClick={() =>
                  onUpdateConfig((prev) => ({
                    ...prev,
                    [lineKey]: { ...prev[lineKey], efficiency: preset },
                  }))
                }
                className={`px-2.5 py-1 rounded-md text-xs font-mono tabular-nums transition-colors ${
                  lineCfg.efficiency === preset
                    ? 'bg-[#005AAA] text-white font-medium'
                    : 'bg-blue-50 text-[#004586] hover:bg-blue-100'
                }`}
              >
                {preset}%
              </button>
            ))}
          </div>
        </div>

        {/* Actual On-Hand & Per-Line Precision Inputs (UPPH, Spare%, Absent%) */}
        <div className="pt-3 border-t border-slate-100 space-y-3">
          <div className="flex items-center justify-between">
            <label htmlFor={`onhand-${lineKey}`} className="text-sm font-medium text-slate-700">
              {t.lines.onHandInputLabel}
            </label>
            <div className="flex items-center gap-1.5">
              <input
                id={`onhand-${lineKey}`}
                type="number"
                min={0}
                max={3000}
                step={1}
                value={lineCfg.actualOnHandPerShift}
                onChange={(e) => {
                  const val = Math.max(0, Math.round(Number(e.target.value) || 0));
                  onUpdateConfig((prev) => ({
                    ...prev,
                    [lineKey]: { ...prev[lineKey], actualOnHandPerShift: val },
                  }));
                }}
                className="w-24 px-2.5 py-1.5 text-right font-mono tabular-nums text-sm font-semibold rounded-lg border border-blue-200 text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#005AAA]"
              />
              <span className="text-xs text-slate-500">{t.common.peoplePerShift}</span>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
            <div>
              <div className="flex items-center justify-between gap-1 mb-1">
                <label htmlFor={`upph-${lineKey}`} className="text-xs font-medium text-slate-600 truncate">
                  {t.lines.lineUpphLabel}
                </label>
                {Math.abs(currentLineUpph - config.upphTarget) > 0.0005 && (
                  <button
                    type="button"
                    onClick={() =>
                      onUpdateConfig((prev) => ({
                        ...prev,
                        [lineKey]: { ...prev[lineKey], upphTarget: prev.upphTarget },
                      }))
                    }
                    className="text-[11px] text-[#005AAA] hover:underline whitespace-nowrap shrink-0"
                  >
                    {t.lines.calibrateFactoryBtn}
                  </button>
                )}
              </div>
              <input
                id={`upph-${lineKey}`}
                type="number"
                min={0.05}
                max={2}
                step={0.005}
                value={currentLineUpph}
                onChange={(e) => {
                  const val = Math.min(2, Math.max(0.05, Number(e.target.value) || 0.05));
                  onUpdateConfig((prev) => ({
                    ...prev,
                    [lineKey]: { ...prev[lineKey], upphTarget: val },
                  }));
                }}
                className="w-full px-2.5 py-1.5 text-right font-mono tabular-nums text-xs font-semibold rounded-lg border border-blue-200 text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#005AAA]"
              />
            </div>

            <div>
              <label htmlFor={`spare-${lineKey}`} className="block text-xs font-medium text-slate-600 mb-1 truncate">
                {t.lines.spareBufferLabel}
              </label>
              <input
                id={`spare-${lineKey}`}
                type="number"
                min={0}
                max={30}
                step={0.5}
                value={currentSpare}
                onChange={(e) => {
                  const val = Math.min(30, Math.max(0, Number(e.target.value) || 0));
                  onUpdateConfig((prev) => ({
                    ...prev,
                    [lineKey]: { ...prev[lineKey], spareBufferPercent: val },
                  }));
                }}
                className="w-full px-2.5 py-1.5 text-right font-mono tabular-nums text-xs font-semibold rounded-lg border border-blue-200 text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#005AAA]"
              />
            </div>

            <div>
              <label htmlFor={`absent-${lineKey}`} className="block text-xs font-medium text-slate-600 mb-1 truncate">
                {t.lines.absenteeismLabel}
              </label>
              <input
                id={`absent-${lineKey}`}
                type="number"
                min={0}
                max={30}
                step={0.5}
                value={currentAbsent}
                onChange={(e) => {
                  const val = Math.min(30, Math.max(0, Number(e.target.value) || 0));
                  onUpdateConfig((prev) => ({
                    ...prev,
                    [lineKey]: { ...prev[lineKey], absenteeismPercent: val },
                  }));
                }}
                className="w-full px-2.5 py-1.5 text-right font-mono tabular-nums text-xs font-semibold rounded-lg border border-blue-200 text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#005AAA]"
              />
            </div>
          </div>
        </div>

        {/* Calculated IE Precision Metrics Grid */}
        <div className="pt-4 border-t border-blue-100 grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-2.5 text-xs">
          <div className="flex justify-between">
            <span className="text-slate-500">{t.lines.effUph}</span>
            <span className="font-mono tabular-nums font-semibold text-slate-900">
              {calc.effectiveUph.toFixed(1)} {t.common.unitsPerHour}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-500">{t.lines.effCt}</span>
            <span className="font-mono tabular-nums font-semibold text-slate-900">
              {calc.effectiveCycleTimeSec.toFixed(2)} {t.common.seconds}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-500">{t.lines.ttLabel}</span>
            <span className="font-mono tabular-nums font-semibold text-slate-900">
              {calc.taktTimeSec.toFixed(2)} {t.common.seconds}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-500">{t.lines.allocPlan}</span>
            <span className="font-mono tabular-nums font-semibold text-slate-900">
              {calc.allocatedPlan.toLocaleString()} {t.sidebar.units}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-500">{t.lines.maxCapDay}</span>
            <span className="font-mono tabular-nums font-semibold text-slate-900">
              {calc.maxDailyCapacity.toLocaleString()} {t.sidebar.units}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-500">{t.lines.varShiftDay}</span>
            <span
              className={`font-mono tabular-nums font-semibold ${
                calc.variancePerShift < 0 ? 'text-red-700' : 'text-emerald-700'
              }`}
            >
              {calc.variancePerShift >= 0 ? '+' : ''}
              {calc.variancePerShift} / {calc.varianceDailyTotal >= 0 ? '+' : ''}
              {calc.varianceDailyTotal}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-500">{t.lines.exactReqLabel}</span>
            <span className="font-mono tabular-nums font-semibold text-[#005AAA]">
              {calc.exactRequiredPerShift.toFixed(2)} {t.common.peoplePerShift}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-500">{t.lines.breakEvenEffLabel}</span>
            <span
              className={`font-mono tabular-nums font-semibold ${
                calc.breakEvenEffPercent > lineCfg.efficiency ? 'text-amber-700' : 'text-emerald-700'
              }`}
            >
              {calc.breakEvenEffPercent.toFixed(2)}%
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-500">{t.lines.maxCapOnHandLabel}</span>
            <span className="font-mono tabular-nums font-semibold text-slate-900">
              {calc.maxCapacityWithOnHand.toLocaleString()} {t.sidebar.units}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-500">{t.lines.otPerShiftLabel}</span>
            <span
              className={`font-mono tabular-nums font-semibold ${
                calc.otHoursPerShiftNeeded > 0 ? 'text-amber-700' : 'text-slate-700'
              }`}
            >
              {calc.otHoursPerShiftNeeded.toFixed(2)} {t.common.hours}
            </span>
          </div>
          <div className="flex justify-between sm:col-span-2 pt-1 border-t border-slate-100">
            <span className="text-slate-500">{t.lines.manHoursUnitLabel}</span>
            <span className="font-mono tabular-nums font-medium text-slate-700">
              {calc.manHoursPerUnit.toFixed(3)} hrs · Eff UPPH {calc.effectiveUpph.toFixed(3)}
            </span>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-6">
      {/* Allocation Mode Selector */}
      <section className="rounded-xl bg-white border border-blue-100 p-5 sm:p-6">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div>
            <h2 className="font-display text-base font-semibold text-[#004586]">
              {t.lines.allocTitle}
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              {t.lines.allocMeta(config.productionPlan, result.totalProductionHours)}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-1 p-1 bg-blue-50/90 rounded-lg self-start">
            {(
              [
                { id: 'proportional', label: t.lines.modeProp },
                { id: 'priorityA', label: t.lines.modePrioA },
                { id: 'custom', label: t.lines.modeCustom },
              ] as { id: AllocationMode; label: string }[]
            ).map((mode) => (
              <button
                key={mode.id}
                type="button"
                onClick={() =>
                  onUpdateConfig((prev) => ({ ...prev, allocationMode: mode.id }))
                }
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                  config.allocationMode === mode.id
                    ? 'bg-[#005AAA] text-white shadow-sm'
                    : 'text-[#004586] hover:bg-white/70'
                }`}
              >
                {mode.label}
              </button>
            ))}
          </div>
        </div>

        {config.allocationMode === 'custom' && (
          <div className="mt-4 pt-4 border-t border-blue-100 flex flex-col sm:flex-row sm:items-center gap-4">
            <label htmlFor="custom-split-slider" className="text-xs font-medium text-slate-700 whitespace-nowrap">
              {t.lines.customSplitLabel}
            </label>
            <input
              id="custom-split-slider"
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
              className="flex-1 accent-[#005AAA] cursor-pointer"
            />
            <span className="font-mono tabular-nums text-xs font-semibold text-slate-900 whitespace-nowrap">
              Line A {config.customSplitRatioA.toFixed(1)}% ({result.lineA.allocatedPlan.toLocaleString()}) · Line B{' '}
              {(100 - config.customSplitRatioA).toFixed(1)}% ({result.lineB.allocatedPlan.toLocaleString()})
            </span>
          </div>
        )}
      </section>

      {/* Two Line Cards */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {renderLinePanel('lineA', result.lineA)}
        {renderLinePanel('lineB', result.lineB)}
      </section>

      {/* Sensitivity Matrix Table */}
      <section className="rounded-xl bg-white border border-blue-100 overflow-hidden">
        <div className="px-5 sm:px-6 py-4 border-b border-blue-100 bg-[#F7FAFF]">
          <h2 className="font-display text-base font-semibold text-[#004586]">
            {t.lines.matrixTitle}
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            {t.lines.matrixDesc(config.productionPlan)}
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left border-collapse">
            <thead>
              <tr className="border-b border-blue-100 bg-slate-50/70 text-xs font-semibold text-slate-600">
                <th className="py-3 px-4 sm:px-6 whitespace-nowrap">{t.lines.colEff}</th>
                <th className="py-3 px-3 text-right whitespace-nowrap">{t.lines.colLineACt}</th>
                <th className="py-3 px-3 text-right whitespace-nowrap">{t.lines.colLineBCt}</th>
                <th className="py-3 px-3 text-right whitespace-nowrap">{t.lines.colMaxCap}</th>
                <th className="py-3 px-3 text-right whitespace-nowrap">{t.lines.colEffUpph}</th>
                <th className="py-3 px-3 text-right whitespace-nowrap">{t.lines.colMpShift}</th>
                <th className="py-3 px-3 text-right whitespace-nowrap">{t.lines.colMpDay}</th>
                <th className="py-3 px-4 sm:px-6 text-right whitespace-nowrap">
                  {t.lines.colVsOnHand(result.totalActualOnHandPerShift)}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {SENSITIVITY_STEPS.map((eff) => {
                const ratio = eff / 100;
                const uphA = config.lineA.nominalUph * ratio;
                const uphB = config.lineB.nominalUph * ratio;
                const ctA = 3600 / uphA;
                const ctB = 3600 / uphB;
                const maxCap = Math.round((uphA + uphB) * result.totalProductionHours);
                const effUpph = config.upphTarget * ratio;
                const reqShift = Math.ceil(
                  config.productionPlan / (effUpph * result.totalProductionHours)
                );
                const reqDay = reqShift * config.shiftsPerDay;
                const variance = result.totalActualOnHandPerShift - reqShift;

                return (
                  <tr
                    key={eff}
                    className={`hover:bg-blue-50/35 transition-colors ${
                      eff === Math.round((config.lineA.efficiency + config.lineB.efficiency) / 2)
                        ? 'bg-blue-50/60'
                        : ''
                    }`}
                  >
                    <td className="py-3 px-4 sm:px-6 font-mono tabular-nums font-semibold text-slate-900">
                      {eff}%
                    </td>
                    <td className="py-3 px-3 text-right font-mono tabular-nums text-slate-700">
                      {uphA.toFixed(1)} · {ctA.toFixed(1)}s
                    </td>
                    <td className="py-3 px-3 text-right font-mono tabular-nums text-slate-700">
                      {uphB.toFixed(1)} · {ctB.toFixed(1)}s
                    </td>
                    <td
                      className={`py-3 px-3 text-right font-mono tabular-nums ${
                        maxCap < config.productionPlan ? 'text-red-700 font-semibold' : 'text-slate-800'
                      }`}
                    >
                      {maxCap.toLocaleString()}
                    </td>
                    <td className="py-3 px-3 text-right font-mono tabular-nums text-slate-700">
                      {effUpph.toFixed(3)}
                    </td>
                    <td className="py-3 px-3 text-right font-mono tabular-nums font-semibold text-[#005AAA]">
                      {reqShift.toLocaleString()}
                    </td>
                    <td className="py-3 px-3 text-right font-mono tabular-nums text-slate-700">
                      {reqDay.toLocaleString()}
                    </td>
                    <td
                      className={`py-3 px-4 sm:px-6 text-right font-mono tabular-nums font-semibold ${
                        variance < -config.shortageThresholdPeople
                          ? 'text-red-700'
                          : variance < 0
                            ? 'text-amber-700'
                            : 'text-emerald-700'
                      }`}
                    >
                      {variance >= 0 ? '+' : ''}
                      {variance.toLocaleString()} {t.common.peoplePerShift}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
};
