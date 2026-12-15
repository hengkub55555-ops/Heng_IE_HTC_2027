import React from 'react';
import { ArrowRight, RotateCcw } from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext';
import {
  FactoryCalculationResult,
  ForecastPoint,
  HistoricalRecord,
  IEConfig,
} from '../types/manpower';
import { ForecastChart } from './ForecastChart';
import { ShortageAlertBanner } from './ShortageAlertBanner';

interface DashboardViewProps {
  config: IEConfig;
  result: FactoryCalculationResult;
  history: HistoricalRecord[];
  forecast: ForecastPoint[];
  onUpdateConfig: (updater: (prev: IEConfig) => IEConfig) => void;
  onToggleAutoSave: (enabled: boolean) => void;
  onResetBaseline: () => void;
  onNavigate: (tab: 'outlook' | 'lines' | 'history' | 'standards' | 'innovation') => void;
}

const PLAN_PRESETS = [5000, 5500, 6000, 6500, 7000];

export const DashboardView: React.FC<DashboardViewProps> = ({
  config,
  result,
  history,
  forecast,
  onUpdateConfig,
  onToggleAutoSave,
  onResetBaseline,
  onNavigate,
}) => {
  const { t } = useLanguage();
  const lineARow = result.lineA;
  const lineBRow = result.lineB;

  const getStatusLabel = (status: string): { text: string; className: string } => {
    switch (status) {
      case 'overload':
        return { text: t.common.overload, className: 'text-red-700 font-semibold' };
      case 'shortage':
        return { text: t.common.shortage, className: 'text-red-700 font-semibold' };
      case 'warning':
        return { text: t.common.warning, className: 'text-amber-700 font-semibold' };
      default:
        return { text: t.common.optimal, className: 'text-emerald-700 font-semibold' };
    }
  };

  const allocModeText =
    config.allocationMode === 'proportional'
      ? t.dashboard.allocProportional
      : config.allocationMode === 'priorityA'
        ? t.dashboard.allocPriorityA
        : t.dashboard.allocCustom(config.customSplitRatioA, (100 - config.customSplitRatioA).toFixed(1));

  return (
    <div className="space-y-6">
      <ShortageAlertBanner
        config={config}
        result={result}
        onNavigateToLines={() => onNavigate('lines')}
      />

      {/* Interactive Daily Production Plan & Quick Efficiency Adjustment Panel */}
      <section className="rounded-xl bg-white border border-blue-100 p-5 sm:p-6">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3 pb-4 border-b border-blue-100">
          <div>
            <h2 className="font-display text-base font-semibold text-[#004586]">
              {t.dashboard.panelTitle}
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">{t.dashboard.panelDesc}</p>
          </div>
          <div className="flex flex-wrap items-center gap-2.5 self-start lg:self-auto">
            <div className="flex items-center gap-1 p-1 bg-blue-50/90 rounded-lg" role="group" aria-label="Auto-save mode">
              <button
                type="button"
                onClick={() => onToggleAutoSave(true)}
                className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                  config.autoSaveMode
                    ? 'bg-[#005AAA] text-white shadow-sm'
                    : 'text-[#004586] hover:bg-white/70'
                }`}
              >
                {t.dashboard.autoSaveOnBtn}
              </button>
              <button
                type="button"
                onClick={() => onToggleAutoSave(false)}
                className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                  !config.autoSaveMode
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {t.dashboard.manualModeBtn}
              </button>
            </div>
            <button
              type="button"
              onClick={onResetBaseline}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-blue-200 text-xs font-medium text-[#004586] hover:bg-blue-50 transition-colors whitespace-nowrap shrink-0"
            >
              <RotateCcw className="w-3.5 h-3.5 text-[#005AAA]" />
              <span>{t.dashboard.resetBaselineBtn}</span>
            </button>
          </div>
        </div>

        <div className="mt-5 grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Production Plan Control */}
          <div className="lg:col-span-5 space-y-3">
            <div className="flex items-center justify-between">
              <label htmlFor="dash-plan-input" className="text-sm font-medium text-slate-700">
                {t.dashboard.planLabel}
              </label>
              <div className="flex items-center gap-2">
                <input
                  id="dash-plan-input"
                  type="number"
                  min={500}
                  max={15000}
                  step={50}
                  value={config.productionPlan}
                  onChange={(e) => {
                    const val = Math.max(0, Number(e.target.value) || 0);
                    onUpdateConfig((prev) => ({ ...prev, productionPlan: val }));
                  }}
                  className="w-28 px-2.5 py-1.5 text-right font-mono tabular-nums text-sm font-semibold rounded-lg border border-blue-200 text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#005AAA]"
                />
                <span className="text-xs text-slate-500">{t.common.unitsPerDay}</span>
              </div>
            </div>

            <input
              type="range"
              min={3000}
              max={9000}
              step={50}
              value={Math.min(9000, Math.max(3000, config.productionPlan))}
              onChange={(e) =>
                onUpdateConfig((prev) => ({ ...prev, productionPlan: Number(e.target.value) }))
              }
              aria-label="Production plan slider"
              className="w-full accent-[#005AAA] cursor-pointer"
            />

            <div className="flex flex-wrap items-center gap-1.5">
              {PLAN_PRESETS.map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() =>
                    onUpdateConfig((prev) => ({ ...prev, productionPlan: preset }))
                  }
                  className={`px-2.5 py-1 rounded-md text-xs font-mono tabular-nums transition-colors whitespace-nowrap shrink-0 ${
                    config.productionPlan === preset
                      ? 'bg-[#005AAA] text-white font-medium'
                      : 'bg-blue-50 text-[#004586] hover:bg-blue-100'
                  }`}
                >
                  {preset.toLocaleString()}
                </button>
              ))}
            </div>
          </div>

          {/* Line A Efficiency */}
          <div className="lg:col-span-3 space-y-2.5 lg:border-l lg:border-blue-100 lg:pl-6">
            <div className="flex items-center justify-between">
              <label htmlFor="dash-eff-a" className="text-sm font-medium text-slate-700">
                {t.dashboard.lineAEff}
              </label>
              <span className="font-mono tabular-nums text-sm font-semibold text-[#005AAA]">
                {config.lineA.efficiency.toFixed(0)}%
              </span>
            </div>
            <input
              id="dash-eff-a"
              type="range"
              min={60}
              max={115}
              step={1}
              value={config.lineA.efficiency}
              onChange={(e) => {
                const eff = Number(e.target.value);
                onUpdateConfig((prev) => ({
                  ...prev,
                  lineA: { ...prev.lineA, efficiency: eff },
                }));
              }}
              className="w-full accent-[#005AAA] cursor-pointer"
            />
            <div className="flex justify-between text-xs text-slate-500 font-mono tabular-nums">
              <span>{lineARow.effectiveUph.toFixed(1)} UPH</span>
              <span>CT {lineARow.effectiveCycleTimeSec.toFixed(2)}s</span>
            </div>
          </div>

          {/* Line B Efficiency */}
          <div className="lg:col-span-4 space-y-2.5 lg:border-l lg:border-blue-100 lg:pl-6">
            <div className="flex items-center justify-between">
              <label htmlFor="dash-eff-b" className="text-sm font-medium text-slate-700">
                {t.dashboard.lineBEff}
              </label>
              <span className="font-mono tabular-nums text-sm font-semibold text-[#0284C7]">
                {config.lineB.efficiency.toFixed(0)}%
              </span>
            </div>
            <input
              id="dash-eff-b"
              type="range"
              min={60}
              max={115}
              step={1}
              value={config.lineB.efficiency}
              onChange={(e) => {
                const eff = Number(e.target.value);
                onUpdateConfig((prev) => ({
                  ...prev,
                  lineB: { ...prev.lineB, efficiency: eff },
                }));
              }}
              className="w-full accent-[#0284C7] cursor-pointer"
            />
            <div className="flex justify-between text-xs text-slate-500 font-mono tabular-nums">
              <span>{lineBRow.effectiveUph.toFixed(1)} UPH</span>
              <span>CT {lineBRow.effectiveCycleTimeSec.toFixed(2)}s</span>
            </div>
          </div>
        </div>
      </section>

      {/* 4-Column KPI Strip */}
      <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="rounded-xl bg-white border border-blue-100 p-5">
          <div className="text-xs font-medium text-slate-500">{t.dashboard.kpiPlanTitle}</div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="font-mono tabular-nums text-2xl font-semibold text-slate-900">
              {config.productionPlan.toLocaleString()}
            </span>
            <span className="text-xs text-slate-500">{t.common.unitsPerDay}</span>
          </div>
          <div className="mt-3 pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
            <span className="text-slate-500">
              {t.dashboard.kpiMaxCap} ({result.totalProductionHours}h)
            </span>
            <span
              className={`font-mono tabular-nums font-medium ${
                result.overallUtilizationPercent > 100
                  ? 'text-red-700'
                  : result.overallUtilizationPercent >= config.capacityWarningPercent
                    ? 'text-amber-700'
                    : 'text-slate-800'
              }`}
            >
              {result.combinedMaxDailyCapacity.toLocaleString()} ({result.overallUtilizationPercent.toFixed(1)}%)
            </span>
          </div>
        </div>

        <div className="rounded-xl bg-white border border-blue-100 p-5">
          <div className="text-xs font-medium text-slate-500">{t.dashboard.kpiOptimalTitle}</div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="font-mono tabular-nums text-2xl font-semibold text-[#005AAA]">
              {result.totalRequiredPerShift.toLocaleString()}
            </span>
            <span className="text-xs text-slate-500">{t.common.peoplePerShift}</span>
            <span className="text-xs font-mono tabular-nums text-slate-400">
              ({result.totalExactRequiredPerShift.toFixed(1)})
            </span>
          </div>
          <div className="mt-3 pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
            <span className="text-slate-500">{t.dashboard.kpiTotalShifts(config.shiftsPerDay)}</span>
            <span className="font-mono tabular-nums font-medium text-slate-800">
              {result.totalRequiredDailyTotal.toLocaleString()} {t.common.peoplePerDay} (Base {result.baselineRequiredPerShift.toLocaleString()})
            </span>
          </div>
        </div>

        <div className="rounded-xl bg-white border border-blue-100 p-5">
          <div className="text-xs font-medium text-slate-500">{t.dashboard.kpiOnHandTitle}</div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="font-mono tabular-nums text-2xl font-semibold text-slate-900">
              {result.totalActualOnHandPerShift.toLocaleString()}
            </span>
            <span className="text-xs text-slate-500">{t.common.peoplePerShift}</span>
          </div>
          <div className="mt-3 pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
            <span className="text-slate-500">{t.dashboard.kpiVarianceSub}</span>
            <span
              className={`font-mono tabular-nums font-semibold ${
                result.totalShortagePerShift > config.shortageThresholdPeople
                  ? 'text-red-700'
                  : result.totalVariancePerShift < 0
                    ? 'text-amber-700'
                    : 'text-emerald-700'
              }`}
            >
              {result.totalVariancePerShift >= 0 ? '+' : ''}
              {result.totalVariancePerShift.toLocaleString()} /{' '}
              {result.totalVarianceDailyTotal >= 0 ? '+' : ''}
              {result.totalVarianceDailyTotal.toLocaleString()}
            </span>
          </div>
        </div>

        <div className="rounded-xl bg-white border border-blue-100 p-5">
          <div className="text-xs font-medium text-slate-500">{t.dashboard.kpiUpphTitle}</div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="font-mono tabular-nums text-2xl font-semibold text-slate-900">
              {result.effectiveFactoryUpph.toFixed(3)}
            </span>
            <span className="text-xs text-slate-500">
              UPPH ({t.dashboard.kpiTarget} {config.upphTarget.toFixed(2)})
            </span>
          </div>
          <div className="mt-3 pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
            <span className="text-slate-500">{t.dashboard.kpiFactoryTt}</span>
            <span className="font-mono tabular-nums font-medium text-[#005AAA]">
              {result.factoryTaktTimeSec.toFixed(2)} {t.common.secPerUnit}
            </span>
          </div>
        </div>
      </section>

      {/* IE Line Breakdown Table */}
      <section className="rounded-xl bg-white border border-blue-100 overflow-hidden">
        <div className="px-5 sm:px-6 py-4 border-b border-blue-100 bg-[#F7FAFF] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
          <div>
            <h2 className="font-display text-base font-semibold text-[#004586]">
              {t.dashboard.tableTitle}
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              {t.dashboard.tableMeta(config.shiftHours, result.totalProductionHours, allocModeText)}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-4 shrink-0">
            <button
              type="button"
              onClick={() => onNavigate('innovation')}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0284C7] hover:text-[#004586] whitespace-nowrap shrink-0"
            >
              <span>{t.dashboard.openOptimizerBtn}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => onNavigate('lines')}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#005AAA] hover:text-[#004586] whitespace-nowrap shrink-0"
            >
              <span>{t.dashboard.manageLinesBtn}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left border-collapse">
            <thead>
              <tr className="border-b border-blue-100 bg-slate-50/70 text-xs font-semibold text-slate-600">
                <th className="py-3 px-4 sm:px-6 whitespace-nowrap">{t.dashboard.colLine}</th>
                <th className="py-3 px-3 text-right whitespace-nowrap">{t.dashboard.colNomUph}</th>
                <th className="py-3 px-3 text-right whitespace-nowrap">{t.dashboard.colEff}</th>
                <th className="py-3 px-3 text-right whitespace-nowrap">{t.dashboard.colEffUph}</th>
                <th className="py-3 px-3 text-right whitespace-nowrap">{t.dashboard.colCt}</th>
                <th className="py-3 px-3 text-right whitespace-nowrap">{t.dashboard.colTt}</th>
                <th className="py-3 px-3 text-right whitespace-nowrap">{t.dashboard.colAlloc}</th>
                <th className="py-3 px-3 text-right whitespace-nowrap">{t.dashboard.colUtil}</th>
                <th className="py-3 px-3 text-right whitespace-nowrap">{t.dashboard.colReqShift}</th>
                <th className="py-3 px-3 text-right whitespace-nowrap">{t.dashboard.colReqDay}</th>
                <th className="py-3 px-3 text-right whitespace-nowrap">{t.dashboard.colOnHand}</th>
                <th className="py-3 px-3 text-right whitespace-nowrap">{t.dashboard.colVar}</th>
                <th className="py-3 px-4 sm:px-6 whitespace-nowrap">{t.dashboard.colStatus}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {[lineARow, lineBRow].map((row) => {
                const st = getStatusLabel(row.status);
                return (
                  <tr key={row.id} className="hover:bg-blue-50/35 transition-colors">
                    <td className="py-3.5 px-4 sm:px-6 font-semibold text-slate-900 whitespace-nowrap">
                      {row.name}
                    </td>
                    <td className="py-3.5 px-3 text-right font-mono tabular-nums text-slate-700">
                      {row.nominalUph}
                    </td>
                    <td className="py-3.5 px-3 text-right font-mono tabular-nums text-slate-900 font-medium">
                      {row.efficiency.toFixed(0)}%
                    </td>
                    <td className="py-3.5 px-3 text-right font-mono tabular-nums text-slate-900">
                      {row.effectiveUph.toFixed(1)}
                    </td>
                    <td className="py-3.5 px-3 text-right font-mono tabular-nums text-slate-900 font-medium">
                      {row.effectiveCycleTimeSec.toFixed(2)}s
                    </td>
                    <td className="py-3.5 px-3 text-right font-mono tabular-nums text-slate-900 font-medium">
                      {row.taktTimeSec.toFixed(2)}s
                    </td>
                    <td className="py-3.5 px-3 text-right font-mono tabular-nums text-slate-900">
                      {row.allocatedPlan.toLocaleString()}
                    </td>
                    <td
                      className={`py-3.5 px-3 text-right font-mono tabular-nums font-medium ${
                        row.utilizationPercent > 100
                          ? 'text-red-700'
                          : row.utilizationPercent >= config.capacityWarningPercent
                            ? 'text-amber-700'
                            : 'text-slate-700'
                      }`}
                    >
                      {row.utilizationPercent.toFixed(1)}%
                    </td>
                    <td className="py-3.5 px-3 text-right font-mono tabular-nums font-semibold text-[#005AAA]">
                      <div>{row.requiredPerShift.toLocaleString()}</div>
                      <div className="text-[11px] font-normal text-slate-400">
                        {t.dashboard.exactPrefix} {row.exactRequiredPerShift.toFixed(2)}
                      </div>
                    </td>
                    <td className="py-3.5 px-3 text-right font-mono tabular-nums text-slate-700">
                      {row.requiredDailyTotal.toLocaleString()}
                    </td>
                    <td className="py-3.5 px-3 text-right font-mono tabular-nums text-slate-800">
                      {row.actualOnHandPerShift.toLocaleString()}
                    </td>
                    <td
                      className={`py-3.5 px-3 text-right font-mono tabular-nums font-semibold ${
                        row.variancePerShift < 0 ? 'text-red-700' : 'text-emerald-700'
                      }`}
                    >
                      {row.variancePerShift >= 0 ? '+' : ''}
                      {row.variancePerShift.toLocaleString()}
                    </td>
                    <td className={`py-3.5 px-4 sm:px-6 text-xs whitespace-nowrap ${st.className}`}>
                      {st.text}
                    </td>
                  </tr>
                );
              })}

              {/* Factory Total Row */}
              <tr className="bg-blue-50/70 font-semibold border-t border-blue-100">
                <td className="py-3.5 px-4 sm:px-6 text-[#004586] whitespace-nowrap">
                  {t.dashboard.totalFactory}
                </td>
                <td className="py-3.5 px-3 text-right font-mono tabular-nums text-slate-900">
                  {result.combinedNominalUph}
                </td>
                <td className="py-3.5 px-3 text-right font-mono tabular-nums text-slate-500">—</td>
                <td className="py-3.5 px-3 text-right font-mono tabular-nums text-slate-900">
                  {result.combinedEffectiveUph.toFixed(1)}
                </td>
                <td className="py-3.5 px-3 text-right font-mono tabular-nums text-slate-500">—</td>
                <td className="py-3.5 px-3 text-right font-mono tabular-nums text-slate-900">
                  {result.factoryTaktTimeSec.toFixed(2)}s
                </td>
                <td className="py-3.5 px-3 text-right font-mono tabular-nums text-slate-900">
                  {config.productionPlan.toLocaleString()}
                </td>
                <td className="py-3.5 px-3 text-right font-mono tabular-nums text-slate-900">
                  {result.overallUtilizationPercent.toFixed(1)}%
                </td>
                <td className="py-3.5 px-3 text-right font-mono tabular-nums text-[#005AAA]">
                  <div>{result.totalRequiredPerShift.toLocaleString()}</div>
                  <div className="text-[11px] font-normal text-slate-500">
                    {t.dashboard.exactPrefix} {result.totalExactRequiredPerShift.toFixed(2)}
                  </div>
                </td>
                <td className="py-3.5 px-3 text-right font-mono tabular-nums text-slate-900">
                  {result.totalRequiredDailyTotal.toLocaleString()}
                </td>
                <td className="py-3.5 px-3 text-right font-mono tabular-nums text-slate-900">
                  {result.totalActualOnHandPerShift.toLocaleString()}
                </td>
                <td
                  className={`py-3.5 px-3 text-right font-mono tabular-nums ${
                    result.totalVariancePerShift < 0 ? 'text-red-700' : 'text-emerald-700'
                  }`}
                >
                  {result.totalVariancePerShift >= 0 ? '+' : ''}
                  {result.totalVariancePerShift.toLocaleString()}
                </td>
                <td className="py-3.5 px-4 sm:px-6 text-xs whitespace-nowrap text-slate-700">
                  {result.isShortageAlert
                    ? t.dashboard.statusAlertShortage
                    : result.isCapacityAlert
                      ? t.dashboard.statusAlertCap
                      : t.dashboard.statusReady}
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        {result.crossLineTransferablePeople > 0 && (
          <div className="px-5 sm:px-6 py-3 bg-[#F7FAFF] border-t border-blue-100 flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="font-medium text-[#004586] font-mono tabular-nums">
              {t.dashboard.crossTransferLabel(
                result.crossLineTransferablePeople,
                result.crossLineTransferDirection === 'AtoB' ? 'Line A → Line B' : 'Line B → Line A',
                result.netShortageAfterTransferPerShift
              )}
            </span>
            <button
              type="button"
              onClick={() => onNavigate('innovation')}
              className="inline-flex items-center gap-1 font-semibold text-[#005AAA] hover:underline whitespace-nowrap shrink-0"
            >
              <span>{t.dashboard.openOptimizerBtn}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        )}
      </section>

      {/* Historical & 7-Day Forecast Trend Preview */}
      <section className="rounded-xl bg-white border border-blue-100 p-5 sm:p-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 pb-4 border-b border-blue-100 mb-4">
          <div>
            <h2 className="font-display text-base font-semibold text-[#004586]">
              {t.dashboard.trendTitle}
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              {t.dashboard.trendDesc(history.length, result.totalActualOnHandPerShift)}
            </p>
          </div>
          <div className="flex items-center gap-4 shrink-0">
            <button
              type="button"
              onClick={() => onNavigate('outlook')}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#005AAA] hover:text-[#004586] whitespace-nowrap shrink-0"
            >
              <span>{t.dashboard.openOutlookBtn}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => onNavigate('history')}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 hover:text-slate-900 whitespace-nowrap shrink-0"
            >
              <span>{t.dashboard.historyDbBtn}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        <ForecastChart
          history={history}
          forecast={forecast}
          baselineOnHandPerShift={result.totalActualOnHandPerShift}
          shortageThresholdPeople={config.shortageThresholdPeople}
        />
      </section>
    </div>
  );
};
