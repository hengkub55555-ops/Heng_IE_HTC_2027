import React, { useState } from 'react';
import { useLanguage } from '../i18n/LanguageContext';
import { ForecastPoint, HistoricalRecord } from '../types/manpower';

interface ForecastChartProps {
  history: HistoricalRecord[];
  forecast: ForecastPoint[];
  baselineOnHandPerShift: number;
  shortageThresholdPeople: number;
}

interface CombinedPoint {
  date: string;
  label: string;
  kind: 'history' | 'forecast';
  requiredPerShift: number;
  productionPlan: number;
  upperBound?: number;
  lowerBound?: number;
  isShortageRisk: boolean;
}

export const ForecastChart: React.FC<ForecastChartProps> = ({
  history,
  forecast,
  baselineOnHandPerShift,
  shortageThresholdPeople,
}) => {
  const { t } = useLanguage();
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);

  const recentHistory = history.slice(-14);
  const points: CombinedPoint[] = [
    ...recentHistory.map((h) => ({
      date: h.date,
      label: h.date.slice(5),
      kind: 'history' as const,
      requiredPerShift: h.requiredPerShift,
      productionPlan: h.productionPlan,
      isShortageRisk: h.shortagePerShift > shortageThresholdPeople,
    })),
    ...forecast.map((f) => ({
      date: f.date,
      label: f.label,
      kind: 'forecast' as const,
      requiredPerShift: f.projectedRequiredPerShift,
      productionPlan: f.projectedPlan,
      upperBound: f.upperBoundPerShift,
      lowerBound: f.lowerBoundPerShift,
      isShortageRisk: f.isShortageRisk,
    })),
  ];

  if (points.length === 0) {
    return (
      <div className="h-64 flex items-center justify-center text-sm text-slate-500">
        {t.chart.noData}
      </div>
    );
  }

  const width = 880;
  const height = 280;
  const padLeft = 56;
  const padRight = 24;
  const padTop = 24;
  const padBottom = 38;
  const plotW = width - padLeft - padRight;
  const plotH = height - padTop - padBottom;

  const allValues = [
    baselineOnHandPerShift,
    baselineOnHandPerShift + shortageThresholdPeople,
    ...points.map((p) => p.upperBound ?? p.requiredPerShift),
    ...points.map((p) => p.lowerBound ?? p.requiredPerShift),
  ];
  const rawMin = Math.min(...allValues);
  const rawMax = Math.max(...allValues);
  const minVal = Math.floor((rawMin - 40) / 50) * 50;
  const maxVal = Math.ceil((rawMax + 40) / 50) * 50;
  const valRange = Math.max(100, maxVal - minVal);

  const getX = (idx: number) =>
    padLeft + (points.length <= 1 ? plotW / 2 : (idx / (points.length - 1)) * plotW);
  const getY = (val: number) => padTop + plotH - ((val - minVal) / valRange) * plotH;

  const historyPts = points.filter((p) => p.kind === 'history');
  const historySplitIdx = historyPts.length - 1;

  const historyPath = historyPts
    .map((p, i) => `${i === 0 ? 'M' : 'L'} ${getX(i).toFixed(1)} ${getY(p.requiredPerShift).toFixed(1)}`)
    .join(' ');

  const forecastStartIdx = Math.max(0, historySplitIdx);
  const forecastSlice = points.slice(forecastStartIdx);
  const forecastPath = forecastSlice
    .map(
      (p, i) =>
        `${i === 0 ? 'M' : 'L'} ${getX(forecastStartIdx + i).toFixed(1)} ${getY(p.requiredPerShift).toFixed(1)}`
    )
    .join(' ');

  const forecastOnlyStart = historyPts.length;
  const forecastOnly = points.slice(forecastOnlyStart);
  let bandPath = '';
  if (forecastOnly.length > 0) {
    const upperCoords = forecastOnly.map(
      (p, i) =>
        `${getX(forecastOnlyStart + i).toFixed(1)},${getY(p.upperBound ?? p.requiredPerShift).toFixed(1)}`
    );
    const lowerCoords = [...forecastOnly]
      .reverse()
      .map(
        (p, i) =>
          `${getX(forecastOnlyStart + (forecastOnly.length - 1 - i)).toFixed(1)},${getY(p.lowerBound ?? p.requiredPerShift).toFixed(1)}`
      );
    const bridgePoint =
      historySplitIdx >= 0
        ? `${getX(historySplitIdx).toFixed(1)},${getY(points[historySplitIdx].requiredPerShift).toFixed(1)}`
        : '';
    bandPath = `M ${bridgePoint ? bridgePoint + ' L ' : ''}${upperCoords.join(' L ')} L ${lowerCoords.join(' L ')} Z`;
  }

  const baselineY = getY(baselineOnHandPerShift);
  const alertLimitY = getY(baselineOnHandPerShift + shortageThresholdPeople);
  const yTicks = 4;
  const tickValues = Array.from({ length: yTicks + 1 }, (_, i) =>
    Math.round(minVal + (valRange / yTicks) * i)
  );

  const activePoint = hoverIdx !== null ? points[hoverIdx] : null;

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-slate-600">
        <div className="flex flex-wrap items-center gap-5">
          <span className="inline-flex items-center gap-2">
            <span className="w-4 h-0.5 bg-slate-800 inline-block" />
            <span>{t.chart.legendHistory}</span>
          </span>
          <span className="inline-flex items-center gap-2">
            <span className="w-4 h-0.5 border-t-2 border-dashed border-[#005AAA] inline-block" />
            <span>{t.chart.legendForecast}</span>
          </span>
          <span className="inline-flex items-center gap-2">
            <span className="w-4 h-0.5 border-t border-dashed border-emerald-600 inline-block" />
            <span>{t.chart.legendOnHand(baselineOnHandPerShift)}</span>
          </span>
          <span className="inline-flex items-center gap-2">
            <span className="w-4 h-0.5 border-t border-dotted border-red-600 inline-block" />
            <span>{t.chart.legendThreshold(baselineOnHandPerShift + shortageThresholdPeople)}</span>
          </span>
        </div>
        {activePoint && (
          <div className="font-mono tabular-nums text-xs text-[#004586] bg-blue-50 px-2.5 py-1 rounded-md">
            {activePoint.date} · {activePoint.productionPlan.toLocaleString()} ·{' '}
            {activePoint.requiredPerShift.toLocaleString()} {t.common.peoplePerShift}
          </div>
        )}
      </div>

      <div className="w-full overflow-x-auto">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="w-full min-w-[640px] h-auto select-none"
          role="img"
          aria-label="Manpower demand history and 7-day forecast chart"
        >
          {/* Horizontal grid lines */}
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

          {/* Vertical separator between History and Forecast */}
          {historySplitIdx >= 0 && forecast.length > 0 && (
            <line
              x1={getX(historySplitIdx)}
              y1={padTop}
              x2={getX(historySplitIdx)}
              y2={height - padBottom}
              stroke="#CBD5E1"
              strokeWidth="1"
              strokeDasharray="3 3"
            />
          )}

          {/* Baseline available manpower reference line */}
          <line
            x1={padLeft}
            y1={baselineY}
            x2={width - padRight}
            y2={baselineY}
            stroke="#16A34A"
            strokeWidth="1.5"
            strokeDasharray="5 4"
          />

          {/* Shortage Alert Threshold line */}
          <line
            x1={padLeft}
            y1={alertLimitY}
            x2={width - padRight}
            y2={alertLimitY}
            stroke="#DC2626"
            strokeWidth="1.25"
            strokeDasharray="2 3"
          />

          {/* Forecast confidence band */}
          {bandPath && <path d={bandPath} fill="rgba(29, 78, 216, 0.10)" />}

          {/* History line */}
          {historyPath && (
            <path
              d={historyPath}
              fill="none"
              stroke="#0F172A"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          )}

          {/* Forecast line */}
          {forecastPath && (
            <path
              d={forecastPath}
              fill="none"
              stroke="#1D4ED8"
              strokeWidth="2.2"
              strokeDasharray="6 4"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          )}

          {/* Data points & X-axis labels */}
          {points.map((p, idx) => {
            const cx = getX(idx);
            const cy = getY(p.requiredPerShift);
            const isHovered = hoverIdx === idx;
            const showLabel = idx % 2 === 0 || idx === points.length - 1;

            return (
              <g
                key={`${p.kind}_${p.date}`}
                onMouseEnter={() => setHoverIdx(idx)}
                onMouseLeave={() => setHoverIdx(null)}
                className="cursor-pointer"
              >
                <rect
                  x={cx - 12}
                  y={padTop}
                  width={24}
                  height={plotH}
                  fill="transparent"
                />
                {isHovered && (
                  <line
                    x1={cx}
                    y1={padTop}
                    x2={cx}
                    y2={height - padBottom}
                    stroke="#94A3B8"
                    strokeWidth="1"
                  />
                )}
                <circle
                  cx={cx}
                  cy={cy}
                  r={isHovered ? 5.5 : 3.5}
                  fill={
                    p.isShortageRisk
                      ? '#DC2626'
                      : p.kind === 'forecast'
                        ? '#1D4ED8'
                        : '#0F172A'
                  }
                  stroke="#FFFFFF"
                  strokeWidth="1.5"
                />
                {showLabel && (
                  <text
                    x={cx}
                    y={height - 12}
                    textAnchor="middle"
                    className={`text-[10px] font-mono ${
                      p.kind === 'forecast' ? 'fill-blue-700 font-medium' : 'fill-slate-500'
                    }`}
                  >
                    {p.label}
                  </text>
                )}
              </g>
            );
          })}
        </svg>
      </div>
    </div>
  );
};
