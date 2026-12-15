import React, { useMemo, useState } from 'react';
import { Download } from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext';
import {
  HistoricalRecord,
  IEConfig,
  OutlookDayPoint,
  OutlookScenario,
} from '../types/manpower';
import { generateMPOutlook } from '../utils/ieCalculator';

interface SummaryOutlookViewProps {
  config: IEConfig;
  history: HistoricalRecord[];
  onExportWithOutlook: (horizonDays: 7 | 14 | 30, scenario: OutlookScenario) => void;
}

export const SummaryOutlookView: React.FC<SummaryOutlookViewProps> = ({
  config,
  history,
  onExportWithOutlook,
}) => {
  const { t } = useLanguage();
  const [horizonDays, setHorizonDays] = useState<7 | 14 | 30>(14);
  const [scenario, setScenario] = useState<OutlookScenario>('current');
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);

  const outlook = useMemo(
    () => generateMPOutlook(history, config, horizonDays, scenario),
    [history, config, horizonDays, scenario]
  );

  const formatStatusLabel = (status: OutlookDayPoint['status']): { text: string; className: string } => {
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

  const width = 920;
  const height = 290;
  const padLeft = 58;
  const padRight = 24;
  const padTop = 24;
  const padBottom = 42;
  const plotW = width - padLeft - padRight;
  const plotH = height - padTop - padBottom;

  const thresholdLimit = outlook.availableOnHandPerShift + config.shortageThresholdPeople;
  const maxYRaw = Math.max(
    outlook.peakRequiredPerShift,
    thresholdLimit,
    outlook.availableOnHandPerShift
  );
  const maxY = Math.ceil((maxYRaw + 80) / 100) * 100;
  const minY = 0;

  const getY = (val: number) => padTop + plotH - ((val - minY) / Math.max(1, maxY - minY)) * plotH;
  const stepW = plotW / Math.max(1, outlook.days.length);
  const barW = Math.max(8, Math.min(34, stepW * 0.62));

  const yTicks = 4;
  const tickValues = Array.from({ length: yTicks + 1 }, (_, i) =>
    Math.round((maxY / yTicks) * i)
  );

  const activeDay = hoverIdx !== null ? outlook.days[hoverIdx] : null;
  const availableY = getY(outlook.availableOnHandPerShift);
  const thresholdY = getY(thresholdLimit);

  const scenarioEffLabel =
    scenario === 'target100'
      ? 'Line A 100% · Line B 100%'
      : scenario === 'conservative'
        ? `Line A ${Math.max(50, config.lineA.efficiency - 5)}% · Line B ${Math.max(50, config.lineB.efficiency - 5)}%`
        : `Line A ${config.lineA.efficiency}% · Line B ${config.lineB.efficiency}%`;

  return (
    <div className="space-y-6">
      {/* Horizon & Scenario Control Header */}
      <section className="rounded-xl bg-white border border-blue-100 p-5 sm:p-6">
        <div className="flex flex-col xl:flex-row xl:items-center xl:justify-between gap-4">
          <div>
            <h2 className="font-display text-base font-semibold text-[#004586]">
              {t.outlook.title}
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              {t.outlook.subtitle(outlook.availableOnHandPerShift, scenarioEffLabel)}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-1 p-1 bg-blue-50/90 rounded-lg">
              {([7, 14, 30] as const).map((days) => (
                <button
                  key={days}
                  type="button"
                  onClick={() => setHorizonDays(days)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                    horizonDays === days
                      ? 'bg-[#005AAA] text-white shadow-sm'
                      : 'text-[#004586] hover:bg-white/70'
                  }`}
                >
                  {t.outlook.daysAhead(days)}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-1 p-1 bg-blue-50/90 rounded-lg">
              {(
                [
                  { id: 'current', label: t.outlook.scenCurrent },
                  { id: 'target100', label: t.outlook.scen100 },
                  { id: 'conservative', label: t.outlook.scenCons },
                ] as { id: OutlookScenario; label: string }[]
              ).map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setScenario(item.id)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                    scenario === item.id
                      ? 'bg-white text-[#005AAA] font-semibold shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => onExportWithOutlook(horizonDays, scenario)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#005AAA] text-white text-xs font-medium hover:bg-[#004586] transition-colors whitespace-nowrap shrink-0"
            >
              <Download className="w-3.5 h-3.5" />
              <span>{t.outlook.exportBtn}</span>
            </button>
          </div>
        </div>
      </section>

      {/* 4-Column Executive MP Outlook KPI Strip */}
      <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="rounded-xl bg-white border border-blue-100 p-5">
          <div className="text-xs font-medium text-slate-500">{t.outlook.kpiAvgReq(horizonDays)}</div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="font-mono tabular-nums text-2xl font-semibold text-[#005AAA]">
              {outlook.avgRequiredPerShift.toLocaleString()}
            </span>
            <span className="text-xs text-slate-500">{t.common.peoplePerShift}</span>
          </div>
          <div className="mt-3 pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
            <span className="text-slate-500">{t.outlook.kpiAvgPlan}</span>
            <span className="font-mono tabular-nums font-medium text-slate-800">
              {outlook.avgProjectedPlan.toLocaleString()} {t.common.unitsPerDay}
            </span>
          </div>
        </div>

        <div className="rounded-xl bg-white border border-blue-100 p-5">
          <div className="text-xs font-medium text-slate-500">{t.outlook.kpiPeak}</div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="font-mono tabular-nums text-2xl font-semibold text-slate-900">
              {outlook.peakRequiredPerShift.toLocaleString()}
            </span>
            <span className="text-xs text-slate-500">{t.common.peoplePerShift}</span>
          </div>
          <div className="mt-3 pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
            <span className="text-slate-500">{t.outlook.kpiPeakDate}</span>
            <span className="font-mono tabular-nums font-medium text-slate-800">
              {outlook.peakDate} ({(outlook.peakRequiredPerShift * config.shiftsPerDay).toLocaleString()} {t.common.peoplePerDay})
            </span>
          </div>
        </div>

        <div className="rounded-xl bg-white border border-blue-100 p-5">
          <div className="text-xs font-medium text-slate-500">{t.outlook.kpiAvgVar}</div>
          <div className="mt-2 flex items-baseline gap-2">
            <span
              className={`font-mono tabular-nums text-2xl font-semibold ${
                outlook.avgVariancePerShift < -config.shortageThresholdPeople
                  ? 'text-red-700'
                  : outlook.avgVariancePerShift < 0
                    ? 'text-amber-700'
                    : 'text-emerald-700'
              }`}
            >
              {outlook.avgVariancePerShift >= 0 ? '+' : ''}
              {outlook.avgVariancePerShift.toLocaleString()}
            </span>
            <span className="text-xs text-slate-500">{t.common.peoplePerShift}</span>
          </div>
          <div className="mt-3 pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
            <span className="text-slate-500">{t.outlook.kpiMaxGap}</span>
            <span
              className={`font-mono tabular-nums font-semibold ${
                outlook.maxShortagePerShift > config.shortageThresholdPeople
                  ? 'text-red-700'
                  : 'text-slate-800'
              }`}
            >
              {outlook.maxShortagePerShift > 0
                ? `-${outlook.maxShortagePerShift.toLocaleString()} ${t.common.peoplePerShift}`
                : t.outlook.noShortage}
            </span>
          </div>
        </div>

        <div className="rounded-xl bg-white border border-blue-100 p-5">
          <div className="text-xs font-medium text-slate-500">{t.outlook.kpiRiskDays}</div>
          <div className="mt-2 flex items-baseline gap-2">
            <span
              className={`font-mono tabular-nums text-2xl font-semibold ${
                outlook.shortageRiskDays > 0 ? 'text-red-700' : 'text-emerald-700'
              }`}
            >
              {outlook.shortageRiskDays} / {horizonDays}
            </span>
            <span className="text-xs text-slate-500">{t.outlook.riskDaysUnit}</span>
          </div>
          <div className="mt-3 pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
            <span className="text-slate-500">{t.outlook.breakEvenEffLabel}</span>
            <span className="font-mono tabular-nums font-medium text-slate-800">
              {outlook.avgBreakEvenEffPercent.toFixed(1)}% ({t.outlook.overloadDays(outlook.overloadDays)})
            </span>
          </div>
        </div>
      </section>

      {/* Stacked Bar + Threshold SVG Chart */}
      <section className="rounded-xl bg-white border border-blue-100 p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-blue-100">
          <div>
            <h3 className="font-display text-base font-semibold text-[#004586]">
              {t.outlook.chartTitle}
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">{t.outlook.chartHint}</p>
          </div>
          {activeDay && (
            <div className="font-mono tabular-nums text-xs text-[#004586] bg-blue-50 px-3 py-1.5 rounded-md">
              {activeDay.dayLabel} · {activeDay.projectedPlan.toLocaleString()} ·{' '}
              {activeDay.totalRequiredPerShift.toLocaleString()} (A:{activeDay.lineARequiredPerShift} / B:
              {activeDay.lineBRequiredPerShift}) · {activeDay.variancePerShift >= 0 ? '+' : ''}
              {activeDay.variancePerShift} {t.common.peoplePerShift}
            </div>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-5 text-xs text-slate-600">
          <span className="inline-flex items-center gap-2">
            <span className="w-3 h-3 rounded-xs bg-[#005AAA] inline-block" />
            <span>{t.outlook.legendLineA}</span>
          </span>
          <span className="inline-flex items-center gap-2">
            <span className="w-3 h-3 rounded-xs bg-[#0EA5E9] inline-block" />
            <span>{t.outlook.legendLineB}</span>
          </span>
          <span className="inline-flex items-center gap-2">
            <span className="w-3 h-3 rounded-xs bg-red-600 inline-block" />
            <span>{t.outlook.legendShortage}</span>
          </span>
          <span className="inline-flex items-center gap-2">
            <span className="w-4 h-0.5 border-t-2 border-dashed border-emerald-600 inline-block" />
            <span>{t.outlook.legendOnHand(outlook.availableOnHandPerShift)}</span>
          </span>
          <span className="inline-flex items-center gap-2">
            <span className="w-4 h-0.5 border-t-2 border-dotted border-red-600 inline-block" />
            <span>{t.outlook.legendThreshold(thresholdLimit)}</span>
          </span>
        </div>

        <div className="w-full overflow-x-auto">
          <svg
            viewBox={`0 0 ${width} ${height}`}
            className="w-full min-w-[660px] h-auto select-none"
            role="img"
            aria-label="MP Outlook daily stacked manpower chart"
          >
            {tickValues.map((val) => {
              const y = getY(val);
              return (
                <g key={val}>
                  <line
                    x1={padLeft}
                    y1={y}
                    x2={width - padRight}
                    y2={y}
                    stroke="#E2E8F0"
                    strokeWidth="1"
                  />
                  <text
                    x={padLeft - 8}
                    y={y + 4}
                    textAnchor="end"
                    className="fill-slate-500 text-[11px] font-mono"
                  >
                    {val.toLocaleString()}
                  </text>
                </g>
              );
            })}

            {outlook.days.map((d, idx) => {
              const centerX = padLeft + stepW * idx + stepW / 2;
              const x = centerX - barW / 2;

              const totalH = getY(0) - getY(d.totalRequiredPerShift);
              const lineAH = getY(0) - getY(d.lineARequiredPerShift);
              const lineBH = Math.max(0, totalH - lineAH);

              const yLineA = getY(d.lineARequiredPerShift);
              const yLineB = getY(d.totalRequiredPerShift);

              const showXLabel =
                horizonDays <= 14 || idx % 3 === 0 || idx === outlook.days.length - 1;
              const isHovered = hoverIdx === idx;

              return (
                <g
                  key={d.date}
                  onMouseEnter={() => setHoverIdx(idx)}
                  onMouseLeave={() => setHoverIdx(null)}
                  className="cursor-pointer"
                >
                  <rect
                    x={padLeft + stepW * idx}
                    y={padTop}
                    width={stepW}
                    height={plotH}
                    fill={isHovered ? 'rgba(0, 90, 170, 0.05)' : 'transparent'}
                  />
                  <rect
                    x={x}
                    y={yLineA}
                    width={barW}
                    height={lineAH}
                    fill={d.isShortageAlert ? '#B91C1C' : '#005AAA'}
                    rx={1}
                  />
                  <rect
                    x={x}
                    y={yLineB}
                    width={barW}
                    height={lineBH}
                    fill={d.isShortageAlert ? '#EF4444' : '#0EA5E9'}
                    rx={1}
                  />
                  {showXLabel && (
                    <text
                      x={centerX}
                      y={height - 14}
                      textAnchor="middle"
                      className="fill-slate-500 text-[10px] font-mono"
                    >
                      {d.date.slice(5)}
                    </text>
                  )}
                </g>
              );
            })}

            <line
              x1={padLeft}
              y1={availableY}
              x2={width - padRight}
              y2={availableY}
              stroke="#16A34A"
              strokeWidth="1.75"
              strokeDasharray="6 4"
            />

            <line
              x1={padLeft}
              y1={thresholdY}
              x2={width - padRight}
              y2={thresholdY}
              stroke="#DC2626"
              strokeWidth="1.5"
              strokeDasharray="3 3"
            />
          </svg>
        </div>
      </section>

      {/* Detailed Daily MP Outlook Table */}
      <section className="rounded-xl bg-white border border-blue-100 overflow-hidden">
        <div className="px-5 sm:px-6 py-4 border-b border-blue-100 bg-[#F7FAFF]">
          <h3 className="font-display text-base font-semibold text-[#004586]">
            {t.outlook.tableTitle(horizonDays)}
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">{t.outlook.tableDesc}</p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left border-collapse">
            <thead>
              <tr className="border-b border-blue-100 bg-slate-50/70 text-xs font-semibold text-slate-600">
                <th className="py-3 px-4 sm:px-6 whitespace-nowrap">{t.outlook.colDate}</th>
                <th className="py-3 px-3 text-right whitespace-nowrap">{t.outlook.colProjPlan}</th>
                <th className="py-3 px-3 text-right whitespace-nowrap">{t.outlook.colLineA}</th>
                <th className="py-3 px-3 text-right whitespace-nowrap">{t.outlook.colLineB}</th>
                <th className="py-3 px-3 text-right whitespace-nowrap">{t.outlook.colTotalReq}</th>
                <th className="py-3 px-3 text-right whitespace-nowrap">{t.outlook.colDailyMp}</th>
                <th className="py-3 px-3 text-right whitespace-nowrap">{t.outlook.colOnHand}</th>
                <th className="py-3 px-3 text-right whitespace-nowrap">{t.outlook.colVar}</th>
                <th className="py-3 px-3 text-right whitespace-nowrap">{t.outlook.colUtil}</th>
                <th className="py-3 px-3 text-right whitespace-nowrap">{t.outlook.colBreakEven}</th>
                <th className="py-3 px-4 sm:px-6 whitespace-nowrap">{t.outlook.colStatusAdvice}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {outlook.days.map((d, index) => {
                const st = formatStatusLabel(d.status);
                return (
                  <tr
                    key={d.date}
                    className={`hover:bg-blue-50/35 transition-colors ${
                      index === 0 ? 'bg-blue-50/50' : ''
                    }`}
                  >
                    <td className="py-2.5 px-4 sm:px-6 font-mono tabular-nums text-slate-900 whitespace-nowrap">
                      {d.dayLabel}
                      {index === 0 && (
                        <span className="ml-2 text-xs font-sans font-semibold text-[#005AAA]">
                          · {t.common.today}
                        </span>
                      )}
                    </td>
                    <td className="py-2.5 px-3 text-right font-mono tabular-nums text-slate-800">
                      {d.projectedPlan.toLocaleString()}
                    </td>
                    <td className="py-2.5 px-3 text-right font-mono tabular-nums text-slate-700">
                      {d.lineARequiredPerShift.toLocaleString()}
                    </td>
                    <td className="py-2.5 px-3 text-right font-mono tabular-nums text-slate-700">
                      {d.lineBRequiredPerShift.toLocaleString()}
                    </td>
                    <td className="py-2.5 px-3 text-right font-mono tabular-nums font-semibold text-[#005AAA]">
                      {d.totalRequiredPerShift.toLocaleString()}
                    </td>
                    <td className="py-2.5 px-3 text-right font-mono tabular-nums text-slate-700">
                      {d.totalRequiredDaily.toLocaleString()}
                    </td>
                    <td className="py-2.5 px-3 text-right font-mono tabular-nums text-slate-700">
                      {d.availablePerShift.toLocaleString()}
                    </td>
                    <td
                      className={`py-2.5 px-3 text-right font-mono tabular-nums font-semibold ${
                        d.variancePerShift < -config.shortageThresholdPeople
                          ? 'text-red-700'
                          : d.variancePerShift < 0
                            ? 'text-amber-700'
                            : 'text-emerald-700'
                      }`}
                    >
                      {d.variancePerShift >= 0 ? '+' : ''}
                      {d.variancePerShift.toLocaleString()}
                    </td>
                    <td
                      className={`py-2.5 px-3 text-right font-mono tabular-nums ${
                        d.utilizationPercent > 100
                          ? 'text-red-700 font-semibold'
                          : d.utilizationPercent >= config.capacityWarningPercent
                            ? 'text-amber-700 font-medium'
                            : 'text-slate-700'
                      }`}
                    >
                      {d.utilizationPercent.toFixed(1)}%
                    </td>
                    <td className="py-2.5 px-3 text-right font-mono tabular-nums text-slate-700">
                      {d.breakEvenAvgEffPercent.toFixed(1)}%
                    </td>
                    <td className={`py-2.5 px-4 sm:px-6 text-xs whitespace-nowrap ${st.className}`}>
                      {st.text}
                      {d.recommendedOtHours > 0
                        ? ` · OT +${d.recommendedOtHours.toFixed(1)}h`
                        : d.shortagePerShift > 0
                          ? ` · -${d.shortagePerShift} ${t.sidebar.people}`
                          : ''}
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
