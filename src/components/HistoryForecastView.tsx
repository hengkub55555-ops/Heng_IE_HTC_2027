import React, { useMemo, useState } from 'react';
import { Plus, Search, Trash2 } from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext';
import {
  FactoryCalculationResult,
  ForecastPoint,
  HistoricalRecord,
  IEConfig,
} from '../types/manpower';
import { ForecastChart } from './ForecastChart';

interface HistoryForecastViewProps {
  config: IEConfig;
  result: FactoryCalculationResult;
  history: HistoricalRecord[];
  forecast: ForecastPoint[];
  onAddRecord: (record: HistoricalRecord) => Promise<void>;
  onDeleteRecord: (id: string) => Promise<void>;
}

export const HistoryForecastView: React.FC<HistoryForecastViewProps> = ({
  config,
  result,
  history,
  forecast,
  onAddRecord,
  onDeleteRecord,
}) => {
  const { t } = useLanguage();
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'nominal' | 'warning' | 'shortage'>('all');

  const [formDate, setFormDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [formPlan, setFormPlan] = useState(config.productionPlan);
  const [formActualOutput, setFormActualOutput] = useState(config.productionPlan);
  const [formNotes, setFormNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const riskDays = forecast.filter((f) => f.isShortageRisk).length;
  const peakDay = forecast.reduce(
    (max, cur) => (cur.projectedRequiredPerShift > max.projectedRequiredPerShift ? cur : max),
    forecast[0] ?? {
      date: '-',
      projectedRequiredPerShift: 0,
      projectedPlan: 0,
    }
  );
  const avgForecastHeadcount = Math.round(
    forecast.reduce((sum, f) => sum + f.projectedRequiredPerShift, 0) / Math.max(1, forecast.length)
  );

  const filteredHistory = useMemo(() => {
    return [...history]
      .sort((a, b) => b.date.localeCompare(a.date))
      .filter((item) => {
        const matchesStatus = statusFilter === 'all' || item.status === statusFilter;
        const matchesSearch =
          !searchTerm.trim() ||
          item.date.includes(searchTerm.trim()) ||
          (item.notes ?? '').toLowerCase().includes(searchTerm.trim().toLowerCase());
        return matchesStatus && matchesSearch;
      });
  }, [history, statusFilter, searchTerm]);

  const handleLogSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const shortage = Math.max(0, result.totalRequiredPerShift - result.totalActualOnHandPerShift);
      let status: HistoricalRecord['status'] = 'nominal';
      if (shortage > config.shortageThresholdPeople) status = 'shortage';
      else if (shortage > 0 || result.overallUtilizationPercent >= config.capacityWarningPercent)
        status = 'warning';

      await onAddRecord({
        id: `rec_${formDate}`,
        date: formDate,
        productionPlan: formPlan,
        actualOutput: formActualOutput,
        lineAEff: config.lineA.efficiency,
        lineBEff: config.lineB.efficiency,
        requiredPerShift: result.totalRequiredPerShift,
        actualOnHandPerShift: result.totalActualOnHandPerShift,
        shortagePerShift: shortage,
        effectiveUpph: result.effectiveFactoryUpph,
        status,
        notes: formNotes.trim() || 'Daily production log',
      });
      setFormNotes('');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Forecast Summary Strip */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="rounded-xl bg-white border border-blue-100 p-5">
          <div className="text-xs font-medium text-slate-500">{t.history.kpiAvg7d}</div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="font-mono tabular-nums text-2xl font-semibold text-[#005AAA]">
              {avgForecastHeadcount.toLocaleString()}
            </span>
            <span className="text-xs text-slate-500">{t.common.peoplePerShift}</span>
          </div>
          <div className="mt-2 text-xs text-slate-500 font-mono tabular-nums">
            ≈ {(avgForecastHeadcount * config.shiftsPerDay).toLocaleString()} {t.common.peoplePerDay}
          </div>
        </div>

        <div className="rounded-xl bg-white border border-blue-100 p-5">
          <div className="text-xs font-medium text-slate-500">{t.history.kpiPeak}</div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="font-mono tabular-nums text-2xl font-semibold text-slate-900">
              {peakDay.projectedRequiredPerShift.toLocaleString()}
            </span>
            <span className="text-xs text-slate-500">{t.common.peoplePerShift}</span>
          </div>
          <div className="mt-2 text-xs text-slate-500 font-mono tabular-nums">
            {peakDay.date} · {peakDay.projectedPlan.toLocaleString()} {t.sidebar.units}
          </div>
        </div>

        <div className="rounded-xl bg-white border border-blue-100 p-5">
          <div className="text-xs font-medium text-slate-500">{t.history.kpiRiskDays}</div>
          <div className="mt-2 flex items-baseline gap-2">
            <span
              className={`font-mono tabular-nums text-2xl font-semibold ${
                riskDays > 0 ? 'text-red-700' : 'text-emerald-700'
              }`}
            >
              {riskDays}
            </span>
            <span className="text-xs text-slate-500">{t.history.riskDaysLabel}</span>
          </div>
          <div className="mt-2 text-xs text-slate-500">
            Baseline {result.totalActualOnHandPerShift.toLocaleString()} {t.common.peoplePerShift} (+{config.shortageThresholdPeople})
          </div>
        </div>
      </section>

      {/* Forecast Chart & 7-Day Table */}
      <section className="rounded-xl bg-white border border-blue-100 p-5 sm:p-6 space-y-6">
        <div className="border-b border-blue-100 pb-4">
          <h2 className="font-display text-base font-semibold text-[#004586]">
            {t.history.chartTitle}
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">{t.history.chartDesc}</p>
        </div>

        <ForecastChart
          history={history}
          forecast={forecast}
          baselineOnHandPerShift={result.totalActualOnHandPerShift}
          shortageThresholdPeople={config.shortageThresholdPeople}
        />

        <div className="overflow-x-auto border-t border-blue-100 pt-4">
          <table className="w-full text-sm text-left border-collapse">
            <thead>
              <tr className="border-b border-blue-100 text-xs font-semibold text-slate-600">
                <th className="py-2.5 px-3">{t.history.colFDate}</th>
                <th className="py-2.5 px-3 text-right">{t.history.colFPlan}</th>
                <th className="py-2.5 px-3 text-right">{t.history.colFReq}</th>
                <th className="py-2.5 px-3 text-right">{t.history.colFRange}</th>
                <th className="py-2.5 px-3 text-right">{t.history.colFOnHand}</th>
                <th className="py-2.5 px-3 text-right">{t.history.colFVar}</th>
                <th className="py-2.5 px-3">{t.history.colFRisk}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {forecast.map((f) => (
                <tr key={f.date} className="hover:bg-blue-50/35">
                  <td className="py-2.5 px-3 font-mono tabular-nums text-slate-900">{f.date}</td>
                  <td className="py-2.5 px-3 text-right font-mono tabular-nums text-slate-800">
                    {f.projectedPlan.toLocaleString()}
                  </td>
                  <td className="py-2.5 px-3 text-right font-mono tabular-nums font-semibold text-[#005AAA]">
                    {f.projectedRequiredPerShift.toLocaleString()}
                  </td>
                  <td className="py-2.5 px-3 text-right font-mono tabular-nums text-slate-500 text-xs">
                    {f.lowerBoundPerShift.toLocaleString()} – {f.upperBoundPerShift.toLocaleString()}
                  </td>
                  <td className="py-2.5 px-3 text-right font-mono tabular-nums text-slate-700">
                    {f.availableBaselinePerShift.toLocaleString()}
                  </td>
                  <td
                    className={`py-2.5 px-3 text-right font-mono tabular-nums font-semibold ${
                      f.projectedVariancePerShift < 0 ? 'text-red-700' : 'text-emerald-700'
                    }`}
                  >
                    {f.projectedVariancePerShift >= 0 ? '+' : ''}
                    {f.projectedVariancePerShift.toLocaleString()}
                  </td>
                  <td className="py-2.5 px-3 text-xs font-semibold">
                    {f.isShortageRisk ? (
                      <span className="text-red-700">{t.history.riskHigh}</span>
                    ) : f.projectedVariancePerShift < 0 ? (
                      <span className="text-amber-700">{t.history.riskTight}</span>
                    ) : (
                      <span className="text-emerald-700">{t.history.riskOk}</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Log Daily Record Form */}
      <section className="rounded-xl bg-white border border-blue-100 p-5 sm:p-6">
        <h2 className="font-display text-base font-semibold text-[#004586] pb-3 border-b border-blue-100">
          {t.history.logTitle}
        </h2>

        <form onSubmit={handleLogSubmit} className="mt-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 items-end">
          <div>
            <label htmlFor="log-date" className="block text-xs font-medium text-slate-600 mb-1">
              {t.history.logDate}
            </label>
            <input
              id="log-date"
              type="date"
              required
              value={formDate}
              onChange={(e) => setFormDate(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-blue-200 text-sm font-mono text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#005AAA]"
            />
          </div>
          <div>
            <label htmlFor="log-plan" className="block text-xs font-medium text-slate-600 mb-1">
              {t.history.logPlan}
            </label>
            <input
              id="log-plan"
              type="number"
              required
              min={1}
              value={formPlan}
              onChange={(e) => setFormPlan(Number(e.target.value) || 0)}
              className="w-full px-3 py-2 rounded-lg border border-blue-200 text-sm font-mono tabular-nums text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#005AAA]"
            />
          </div>
          <div>
            <label htmlFor="log-output" className="block text-xs font-medium text-slate-600 mb-1">
              {t.history.logActual}
            </label>
            <input
              id="log-output"
              type="number"
              required
              min={0}
              value={formActualOutput}
              onChange={(e) => setFormActualOutput(Number(e.target.value) || 0)}
              className="w-full px-3 py-2 rounded-lg border border-blue-200 text-sm font-mono tabular-nums text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#005AAA]"
            />
          </div>
          <div>
            <label htmlFor="log-notes" className="block text-xs font-medium text-slate-600 mb-1">
              {t.history.logNotes}
            </label>
            <input
              id="log-notes"
              type="text"
              placeholder={t.history.logNotesPlaceholder}
              value={formNotes}
              onChange={(e) => setFormNotes(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-blue-200 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#005AAA]"
            />
          </div>
          <button
            type="submit"
            disabled={submitting}
            className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg bg-[#005AAA] text-white text-sm font-medium hover:bg-[#004586] transition-colors whitespace-nowrap shrink-0 disabled:opacity-50"
          >
            <Plus className="w-4 h-4" />
            <span>{submitting ? t.history.logSaving : t.history.logBtn}</span>
          </button>
        </form>
      </section>

      {/* Historical Database Table */}
      <section className="rounded-xl bg-white border border-blue-100 overflow-hidden">
        <div className="px-5 sm:px-6 py-4 border-b border-blue-100 bg-[#F7FAFF] flex flex-col md:flex-row md:items-center md:justify-between gap-3">
          <div>
            <h2 className="font-display text-base font-semibold text-[#004586]">
              {t.history.dbTitle(filteredHistory.length)}
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder={t.history.searchPlaceholder}
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-9 pr-3 py-1.5 rounded-lg border border-blue-200 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#005AAA]"
              />
            </div>

            <div className="flex items-center gap-1 p-1 bg-blue-50/90 rounded-lg">
              {(
                [
                  { id: 'all', label: t.history.filterAll },
                  { id: 'nominal', label: t.history.filterNormal },
                  { id: 'warning', label: t.history.filterWarn },
                  { id: 'shortage', label: t.history.filterShort },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setStatusFilter(tab.id)}
                  className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                    statusFilter === tab.id
                      ? 'bg-[#005AAA] text-white shadow-sm'
                      : 'text-[#004586] hover:bg-white/70'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="overflow-x-auto">
          {filteredHistory.length === 0 ? (
            <div className="py-12 text-center text-sm text-slate-500">
              {t.history.emptyMsg}
            </div>
          ) : (
            <table className="w-full text-sm text-left border-collapse">
              <thead>
                <tr className="border-b border-blue-100 bg-slate-50/70 text-xs font-semibold text-slate-600">
                  <th className="py-3 px-4 sm:px-6 whitespace-nowrap">{t.history.colDate}</th>
                  <th className="py-3 px-3 text-right whitespace-nowrap">{t.history.colPlan}</th>
                  <th className="py-3 px-3 text-right whitespace-nowrap">{t.history.colActual}</th>
                  <th className="py-3 px-3 text-right whitespace-nowrap">{t.history.colEffAB}</th>
                  <th className="py-3 px-3 text-right whitespace-nowrap">{t.history.colReqShift}</th>
                  <th className="py-3 px-3 text-right whitespace-nowrap">{t.history.colOnHandShift}</th>
                  <th className="py-3 px-3 text-right whitespace-nowrap">{t.history.colShortage}</th>
                  <th className="py-3 px-3 text-right whitespace-nowrap">{t.history.colUpph}</th>
                  <th className="py-3 px-3 whitespace-nowrap">{t.history.colStatus}</th>
                  <th className="py-3 px-3 whitespace-nowrap">{t.history.colNotes}</th>
                  <th className="py-3 px-4 sm:px-6 text-right whitespace-nowrap">{t.history.colAction}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredHistory.map((item) => (
                  <tr key={item.id} className="hover:bg-blue-50/35">
                    <td className="py-2.5 px-4 sm:px-6 font-mono tabular-nums text-slate-900 whitespace-nowrap">
                      {item.date}
                    </td>
                    <td className="py-2.5 px-3 text-right font-mono tabular-nums text-slate-800">
                      {item.productionPlan.toLocaleString()}
                    </td>
                    <td className="py-2.5 px-3 text-right font-mono tabular-nums text-slate-700">
                      {item.actualOutput.toLocaleString()}
                    </td>
                    <td className="py-2.5 px-3 text-right font-mono tabular-nums text-slate-700 text-xs">
                      {item.lineAEff}% / {item.lineBEff}%
                    </td>
                    <td className="py-2.5 px-3 text-right font-mono tabular-nums font-medium text-[#005AAA]">
                      {item.requiredPerShift.toLocaleString()}
                    </td>
                    <td className="py-2.5 px-3 text-right font-mono tabular-nums text-slate-700">
                      {item.actualOnHandPerShift.toLocaleString()}
                    </td>
                    <td
                      className={`py-2.5 px-3 text-right font-mono tabular-nums font-semibold ${
                        item.shortagePerShift > config.shortageThresholdPeople
                          ? 'text-red-700'
                          : item.shortagePerShift > 0
                            ? 'text-amber-700'
                            : 'text-slate-500'
                      }`}
                    >
                      {item.shortagePerShift > 0 ? `-${item.shortagePerShift}` : '0'}
                    </td>
                    <td className="py-2.5 px-3 text-right font-mono tabular-nums text-slate-700">
                      {item.effectiveUpph.toFixed(3)}
                    </td>
                    <td className="py-2.5 px-3 text-xs font-semibold whitespace-nowrap">
                      {item.status === 'shortage' ? (
                        <span className="text-red-700">{t.history.filterShort}</span>
                      ) : item.status === 'warning' ? (
                        <span className="text-amber-700">{t.history.filterWarn}</span>
                      ) : (
                        <span className="text-emerald-700">{t.history.filterNormal}</span>
                      )}
                    </td>
                    <td className="py-2.5 px-3 text-xs text-slate-600 max-w-[200px] truncate">
                      {item.notes || '—'}
                    </td>
                    <td className="py-2.5 px-4 sm:px-6 text-right">
                      <button
                        type="button"
                        onClick={() => onDeleteRecord(item.id)}
                        className="p-1.5 rounded-md text-slate-400 hover:text-red-700 hover:bg-red-50 transition-colors"
                        aria-label={`Delete record ${item.date}`}
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </section>
    </div>
  );
};
