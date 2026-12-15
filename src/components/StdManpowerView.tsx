import React, { useMemo, useState } from 'react';
import { Download, Plus, RefreshCw, RotateCcw, Search, Trash2 } from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext';
import { StdManpowerData, StdManpowerRow } from '../types/manpower';

interface StdManpowerViewProps {
  stdManpower: StdManpowerData;
  onUpdateStdManpower: (next: StdManpowerData) => void;
  onResetStdManpower: () => void;
  onApplyToOnHand: (lineAPerShift: number, lineBPerShift: number) => void;
  onExportExcel: () => void;
}

type LineViewFilter = 'both' | 'A' | 'B';
type ShiftFilter = 'all' | 'Shift-A' | 'Shift-B';

function computeLineStats(rows: StdManpowerRow[]) {
  const productionTotal = rows
    .filter((r) => !r.isSpare)
    .reduce((sum, r) => sum + r.newStd, 0);
  const spareTotal = rows
    .filter((r) => r.isSpare)
    .reduce((sum, r) => sum + r.newStd, 0);
  const shiftAProd = rows
    .filter((r) => !r.isSpare && r.shift === 'Shift-A')
    .reduce((sum, r) => sum + r.newStd, 0);
  const shiftBProd = rows
    .filter((r) => !r.isSpare && r.shift === 'Shift-B')
    .reduce((sum, r) => sum + r.newStd, 0);
  const shiftASpare = rows
    .filter((r) => r.isSpare && r.shift === 'Shift-A')
    .reduce((sum, r) => sum + r.newStd, 0);
  const shiftBSpare = rows
    .filter((r) => r.isSpare && r.shift === 'Shift-B')
    .reduce((sum, r) => sum + r.newStd, 0);

  return {
    productionTotal,
    spareTotal,
    grandTotal: productionTotal + spareTotal,
    shiftAProd,
    shiftBProd,
    shiftASpare,
    shiftBSpare,
    shiftATotal: shiftAProd + shiftASpare,
    shiftBTotal: shiftBProd + shiftBSpare,
  };
}

export const StdManpowerView: React.FC<StdManpowerViewProps> = ({
  stdManpower,
  onUpdateStdManpower,
  onResetStdManpower,
  onApplyToOnHand,
  onExportExcel,
}) => {
  const { t } = useLanguage();
  const [lineView, setLineView] = useState<LineViewFilter>('both');
  const [shiftFilter, setShiftFilter] = useState<ShiftFilter>('all');
  const [searchTerm, setSearchTerm] = useState('');

  const [newLineKey, setNewLineKey] = useState<'lineA' | 'lineB'>('lineA');
  const [newNo, setNewNo] = useState('9');
  const [newDetail, setNewDetail] = useState('');
  const [newShift, setNewShift] = useState<'Shift-A' | 'Shift-B'>('Shift-A');
  const [newLevel, setNewLevel] = useState('DL');
  const [newStdVal, setNewStdVal] = useState(10);
  const [newIsSpare, setNewIsSpare] = useState(false);

  const statsA = useMemo(() => computeLineStats(stdManpower.lineA), [stdManpower.lineA]);
  const statsB = useMemo(() => computeLineStats(stdManpower.lineB), [stdManpower.lineB]);

  const combinedProd = statsA.productionTotal + statsB.productionTotal;
  const combinedSpare = statsA.spareTotal + statsB.spareTotal;
  const combinedGrand = combinedProd + combinedSpare;

  const handleEditStdValue = (
    lineKey: 'lineA' | 'lineB',
    rowId: string,
    val: number
  ) => {
    const cleanVal = Math.max(0, Math.round(val));
    onUpdateStdManpower({
      ...stdManpower,
      [lineKey]: stdManpower[lineKey].map((r) =>
        r.id === rowId ? { ...r, newStd: cleanVal } : r
      ),
    });
  };

  const handleEditField = (
    lineKey: 'lineA' | 'lineB',
    rowId: string,
    field: keyof Pick<StdManpowerRow, 'no' | 'detail' | 'shift' | 'level'>,
    val: string
  ) => {
    onUpdateStdManpower({
      ...stdManpower,
      [lineKey]: stdManpower[lineKey].map((r) =>
        r.id === rowId ? { ...r, [field]: val } : r
      ),
    });
  };

  const handleDeleteRow = (lineKey: 'lineA' | 'lineB', rowId: string) => {
    onUpdateStdManpower({
      ...stdManpower,
      [lineKey]: stdManpower[lineKey].filter((r) => r.id !== rowId),
    });
  };

  const handleAddRow = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newDetail.trim()) return;
    const row: StdManpowerRow = {
      id: `${newLineKey}_${Date.now()}`,
      no: newIsSpare ? '' : newNo.trim(),
      detail: newDetail.trim(),
      shift: newShift,
      level: newLevel.trim() || 'DL',
      newStd: Math.max(0, Math.round(newStdVal)),
      isSpare: newIsSpare,
    };
    onUpdateStdManpower({
      ...stdManpower,
      [newLineKey]: [...stdManpower[newLineKey], row],
    });
    setNewDetail('');
  };

  const filterRows = (rows: StdManpowerRow[]) => {
    return rows.filter((r) => {
      const matchesShift = shiftFilter === 'all' || r.shift === shiftFilter;
      const matchesSearch =
        !searchTerm.trim() ||
        r.detail.toLowerCase().includes(searchTerm.trim().toLowerCase()) ||
        r.no.includes(searchTerm.trim());
      return matchesShift && matchesSearch;
    });
  };

  const renderSheetTable = (
    title: string,
    stdColumnLabel: string,
    lineKey: 'lineA' | 'lineB',
    rows: StdManpowerRow[],
    stats: ReturnType<typeof computeLineStats>
  ) => {
    const visibleRows = filterRows(rows);

    return (
      <section className="rounded-xl bg-white border border-blue-100 overflow-hidden">
        <div className="px-5 sm:px-6 py-4 border-b border-blue-100 bg-[#F7FAFF] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
          <div>
            <h3 className="font-display text-base font-semibold text-[#004586]">{title}</h3>
            <p className="text-xs text-slate-500 mt-0.5 font-mono tabular-nums">
              Shift-A: {stats.shiftAProd} (+{stats.shiftASpare} Spare = {stats.shiftATotal}) · Shift-B: {stats.shiftBProd} (+{stats.shiftBSpare} Spare = {stats.shiftBTotal})
            </p>
          </div>
          <div className="text-right">
            <span className="text-xs text-slate-500">Total RF Production: </span>
            <span className="font-mono tabular-nums text-base font-bold text-[#005AAA]">
              {stats.productionTotal.toLocaleString()}
            </span>
            <span className="text-xs text-slate-500 ml-2 font-mono tabular-nums">
              ({t.stdManpower.withSpare(stats.grandTotal)})
            </span>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left border-collapse">
            <thead>
              <tr className="border-b border-blue-100 bg-slate-50/80 text-xs font-semibold text-slate-600">
                <th className="py-3 px-4 w-16 text-center whitespace-nowrap">No.</th>
                <th className="py-3 px-4 whitespace-nowrap">Detail</th>
                <th className="py-3 px-3 whitespace-nowrap">Shift</th>
                <th className="py-3 px-3 text-center whitespace-nowrap">Level</th>
                <th className="py-3 px-4 text-right whitespace-nowrap">{stdColumnLabel}</th>
                <th className="py-3 px-4 text-right w-16 whitespace-nowrap">{t.common.delete}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {visibleRows.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-xs text-slate-500">
                    {t.stdManpower.noRows}
                  </td>
                </tr>
              ) : (
                visibleRows.map((row) => (
                  <tr
                    key={row.id}
                    className={`hover:bg-blue-50/35 transition-colors ${
                      row.isSpare ? 'bg-amber-50/30' : ''
                    }`}
                  >
                    <td className="py-2 px-3 text-center">
                      <input
                        type="text"
                        value={row.no}
                        onChange={(e) => handleEditField(lineKey, row.id, 'no', e.target.value)}
                        aria-label={`No ${row.detail}`}
                        className="w-12 px-1.5 py-1 text-center font-mono tabular-nums text-xs text-slate-700 rounded border border-slate-200 hover:border-blue-300 bg-white focus:outline-none focus:ring-2 focus:ring-[#005AAA]"
                      />
                    </td>
                    <td className="py-2 px-3">
                      <input
                        type="text"
                        value={row.detail}
                        onChange={(e) => handleEditField(lineKey, row.id, 'detail', e.target.value)}
                        aria-label={`Detail ${row.detail}`}
                        className="w-full min-w-[200px] px-2 py-1 text-xs font-medium text-slate-900 rounded border border-slate-200 hover:border-blue-300 bg-white focus:outline-none focus:ring-2 focus:ring-[#005AAA]"
                      />
                    </td>
                    <td className="py-2 px-2">
                      <select
                        value={row.shift}
                        onChange={(e) =>
                          handleEditField(
                            lineKey,
                            row.id,
                            'shift',
                            e.target.value as 'Shift-A' | 'Shift-B'
                          )
                        }
                        aria-label={`Shift ${row.detail}`}
                        className="px-2 py-1 font-mono text-xs text-slate-700 rounded border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-[#005AAA]"
                      >
                        <option value="Shift-A">Shift-A</option>
                        <option value="Shift-B">Shift-B</option>
                      </select>
                    </td>
                    <td className="py-2 px-2 text-center">
                      <input
                        type="text"
                        value={row.level}
                        onChange={(e) => handleEditField(lineKey, row.id, 'level', e.target.value)}
                        aria-label={`Level ${row.detail}`}
                        className="w-14 px-1.5 py-1 text-center font-mono text-xs text-slate-700 rounded border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-[#005AAA]"
                      />
                    </td>
                    <td className="py-2 px-4 text-right">
                      <input
                        type="number"
                        min={0}
                        max={2000}
                        value={row.newStd}
                        onChange={(e) =>
                          handleEditStdValue(lineKey, row.id, Number(e.target.value) || 0)
                        }
                        aria-label={`${row.detail} ${stdColumnLabel}`}
                        className="w-20 px-2 py-1 text-right font-mono tabular-nums text-sm font-semibold rounded-md border border-blue-200 text-slate-900 bg-white focus:outline-none focus:ring-2 focus:ring-[#005AAA]"
                      />
                    </td>
                    <td className="py-2 px-4 text-right">
                      <button
                        type="button"
                        onClick={() => handleDeleteRow(lineKey, row.id)}
                        className="p-1 rounded-md text-slate-400 hover:text-red-700 hover:bg-red-50 transition-colors"
                        aria-label={`Delete ${row.detail}`}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
            <tfoot className="border-t border-blue-100 bg-blue-50/70 text-xs">
              <tr>
                <td className="py-2.5 px-4 text-center text-slate-500">—</td>
                <td colSpan={3} className="py-2.5 px-4 font-semibold text-[#004586]">
                  {t.stdManpower.totalProdRow}
                </td>
                <td className="py-2.5 px-4 text-right font-mono tabular-nums text-sm font-bold text-[#005AAA]">
                  {stats.productionTotal.toLocaleString()}
                </td>
                <td />
              </tr>
              <tr className="border-t border-blue-100/70">
                <td className="py-2 px-4 text-center text-slate-500">—</td>
                <td colSpan={3} className="py-2 px-4 font-medium text-slate-700">
                  {t.stdManpower.totalSpareRow}
                </td>
                <td className="py-2 px-4 text-right font-mono tabular-nums font-semibold text-slate-800">
                  {stats.spareTotal.toLocaleString()}
                </td>
                <td />
              </tr>
              <tr className="border-t border-blue-100">
                <td className="py-2.5 px-4 text-center text-slate-500">—</td>
                <td colSpan={3} className="py-2.5 px-4 font-bold text-slate-900">
                  {t.stdManpower.grandTotalRow}
                </td>
                <td className="py-2.5 px-4 text-right font-mono tabular-nums text-sm font-bold text-slate-900">
                  {stats.grandTotal.toLocaleString()}
                </td>
                <td />
              </tr>
            </tfoot>
          </table>
        </div>
      </section>
    );
  };

  return (
    <div className="space-y-6">
      {/* 4-Column Summary Strip */}
      <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="rounded-xl bg-white border border-blue-100 p-5">
          <div className="text-xs font-medium text-slate-500">{t.stdManpower.lineATitle}</div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="font-mono tabular-nums text-2xl font-semibold text-[#005AAA]">
              {statsA.productionTotal.toLocaleString()}
            </span>
            <span className="text-xs text-slate-500">{t.stdManpower.prodLabel}</span>
          </div>
          <div className="mt-3 pt-3 border-t border-slate-100 flex justify-between text-xs">
            <span className="text-slate-500">{t.stdManpower.withSpare(statsA.spareTotal)}</span>
            <span className="font-mono tabular-nums font-medium text-slate-800">
              {statsA.grandTotal.toLocaleString()} ({statsA.shiftATotal}/{t.common.shift})
            </span>
          </div>
        </div>

        <div className="rounded-xl bg-white border border-blue-100 p-5">
          <div className="text-xs font-medium text-slate-500">{t.stdManpower.lineBTitle}</div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="font-mono tabular-nums text-2xl font-semibold text-[#0284C7]">
              {statsB.productionTotal.toLocaleString()}
            </span>
            <span className="text-xs text-slate-500">{t.stdManpower.prodLabel}</span>
          </div>
          <div className="mt-3 pt-3 border-t border-slate-100 flex justify-between text-xs">
            <span className="text-slate-500">{t.stdManpower.withSpare(statsB.spareTotal)}</span>
            <span className="font-mono tabular-nums font-medium text-slate-800">
              {statsB.grandTotal.toLocaleString()} ({statsB.shiftATotal}/{t.common.shift})
            </span>
          </div>
        </div>

        <div className="rounded-xl bg-white border border-blue-100 p-5">
          <div className="text-xs font-medium text-slate-500">{t.stdManpower.combinedTitle}</div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="font-mono tabular-nums text-2xl font-semibold text-slate-900">
              {combinedProd.toLocaleString()}
            </span>
            <span className="text-xs text-slate-500">(2 {t.common.shifts})</span>
          </div>
          <div className="mt-3 pt-3 border-t border-slate-100 flex justify-between text-xs">
            <span className="text-slate-500">{t.stdManpower.allSpare(combinedSpare)}</span>
            <span className="font-mono tabular-nums font-medium text-slate-800">
              {combinedGrand.toLocaleString()} {t.sidebar.people}
            </span>
          </div>
        </div>

        <div className="rounded-xl bg-white border border-blue-100 p-5">
          <div className="text-xs font-medium text-slate-500">{t.stdManpower.shiftSummaryTitle}</div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="font-mono tabular-nums text-2xl font-semibold text-slate-900">
              {(statsA.shiftATotal + statsB.shiftATotal).toLocaleString()}
            </span>
            <span className="text-xs text-slate-500">{t.common.peoplePerShift}</span>
          </div>
          <div className="mt-3 pt-3 border-t border-slate-100 flex justify-between text-xs">
            <span className="text-slate-500">A: {statsA.shiftATotal} · B: {statsB.shiftATotal}</span>
            <button
              type="button"
              onClick={() => onApplyToOnHand(statsA.shiftATotal, statsB.shiftATotal)}
              className="inline-flex items-center gap-1 font-semibold text-[#005AAA] hover:text-[#004586]"
            >
              <RefreshCw className="w-3 h-3" />
              <span>{t.stdManpower.applyOnHandBtn}</span>
            </button>
          </div>
        </div>
      </section>

      {/* Filter & Actions Bar */}
      <section className="rounded-xl bg-white border border-blue-100 p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-1 p-1 bg-blue-50/90 rounded-lg">
            {(
              [
                { id: 'both', label: t.stdManpower.filterBoth },
                { id: 'A', label: t.stdManpower.filterA },
                { id: 'B', label: t.stdManpower.filterB },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setLineView(opt.id)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                  lineView === opt.id
                    ? 'bg-[#005AAA] text-white shadow-sm'
                    : 'text-[#004586] hover:bg-white/70'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-1 p-1 bg-blue-50/90 rounded-lg">
            {(
              [
                { id: 'all', label: t.stdManpower.filterAllShifts },
                { id: 'Shift-A', label: 'Shift-A' },
                { id: 'Shift-B', label: 'Shift-B' },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setShiftFilter(opt.id)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                  shiftFilter === opt.id
                    ? 'bg-white text-[#005AAA] font-semibold shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder={t.stdManpower.searchPlaceholder}
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-9 pr-3 py-1.5 rounded-lg border border-blue-200 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#005AAA]"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={onResetStdManpower}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-blue-200 text-xs font-medium text-[#004586] hover:bg-blue-50 transition-colors whitespace-nowrap shrink-0"
          >
            <RotateCcw className="w-3.5 h-3.5 text-[#005AAA]" />
            <span>{t.stdManpower.resetBtn}</span>
          </button>
          <button
            type="button"
            onClick={onExportExcel}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-[#005AAA] text-white text-xs font-medium hover:bg-[#004586] transition-colors whitespace-nowrap shrink-0"
          >
            <Download className="w-3.5 h-3.5" />
            <span>{t.stdManpower.exportBtn}</span>
          </button>
        </div>
      </section>

      {/* Tables: RF A-line & RF B-line */}
      <div className={`grid grid-cols-1 ${lineView === 'both' ? 'xl:grid-cols-2' : ''} gap-6`}>
        {(lineView === 'both' || lineView === 'A') &&
          renderSheetTable(
            t.stdManpower.lineATitle,
            'New STD',
            'lineA',
            stdManpower.lineA,
            statsA
          )}
        {(lineView === 'both' || lineView === 'B') &&
          renderSheetTable(
            t.stdManpower.lineBTitle,
            'STD New Per Shift',
            'lineB',
            stdManpower.lineB,
            statsB
          )}
      </div>

      {/* Add Station Row Form */}
      <section className="rounded-xl bg-white border border-blue-100 p-5 sm:p-6">
        <h3 className="font-display text-base font-semibold text-[#004586] pb-3 border-b border-blue-100">
          {t.stdManpower.addTitle}
        </h3>
        <form onSubmit={handleAddRow} className="mt-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-7 gap-3 items-end">
          <div>
            <label htmlFor="std-add-line" className="block text-xs font-medium text-slate-600 mb-1">
              {t.stdManpower.addLine}
            </label>
            <select
              id="std-add-line"
              value={newLineKey}
              onChange={(e) => setNewLineKey(e.target.value as 'lineA' | 'lineB')}
              className="w-full px-3 py-2 rounded-lg border border-blue-200 text-sm text-slate-900 bg-white focus:outline-none focus:ring-2 focus:ring-[#005AAA]"
            >
              <option value="lineA">RF A-line</option>
              <option value="lineB">RF B-line</option>
            </select>
          </div>
          <div>
            <label htmlFor="std-add-no" className="block text-xs font-medium text-slate-600 mb-1">
              No.
            </label>
            <input
              id="std-add-no"
              type="text"
              value={newNo}
              disabled={newIsSpare}
              onChange={(e) => setNewNo(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-blue-200 font-mono text-sm text-slate-900 disabled:bg-slate-100"
            />
          </div>
          <div className="lg:col-span-2">
            <label htmlFor="std-add-detail" className="block text-xs font-medium text-slate-600 mb-1">
              {t.stdManpower.addDetail}
            </label>
            <input
              id="std-add-detail"
              type="text"
              required
              placeholder={t.stdManpower.addDetailPlaceholder}
              value={newDetail}
              onChange={(e) => setNewDetail(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-blue-200 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#005AAA]"
            />
          </div>
          <div>
            <label htmlFor="std-add-shift" className="block text-xs font-medium text-slate-600 mb-1">
              {t.stdManpower.addShiftLevel}
            </label>
            <div className="flex gap-1.5">
              <select
                id="std-add-shift"
                value={newShift}
                onChange={(e) => setNewShift(e.target.value as 'Shift-A' | 'Shift-B')}
                className="w-full px-2 py-2 rounded-lg border border-blue-200 text-xs text-slate-900 bg-white"
              >
                <option value="Shift-A">Shift-A</option>
                <option value="Shift-B">Shift-B</option>
              </select>
              <input
                type="text"
                value={newLevel}
                onChange={(e) => setNewLevel(e.target.value)}
                aria-label="Level"
                className="w-16 px-2 py-2 rounded-lg border border-blue-200 text-xs text-center font-mono text-slate-900"
              />
            </div>
          </div>
          <div>
            <label htmlFor="std-add-val" className="block text-xs font-medium text-slate-600 mb-1">
              {t.stdManpower.addStdVal}
            </label>
            <div className="flex items-center gap-2">
              <input
                id="std-add-val"
                type="number"
                min={0}
                value={newStdVal}
                onChange={(e) => setNewStdVal(Number(e.target.value) || 0)}
                className="w-full px-3 py-2 rounded-lg border border-blue-200 font-mono tabular-nums text-sm text-slate-900"
              />
              <label className="inline-flex items-center gap-1 text-xs text-slate-600 whitespace-nowrap">
                <input
                  type="checkbox"
                  checked={newIsSpare}
                  onChange={(e) => setNewIsSpare(e.target.checked)}
                />
                Spare
              </label>
            </div>
          </div>
          <button
            type="submit"
            className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg bg-[#005AAA] text-white text-sm font-medium hover:bg-[#004586] transition-colors whitespace-nowrap shrink-0"
          >
            <Plus className="w-4 h-4" />
            <span>{t.stdManpower.addBtn}</span>
          </button>
        </form>
      </section>
    </div>
  );
};
