import React, { useMemo, useState } from 'react';
import { Download, Plus, RotateCcw, Trash2 } from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext';
import {
  IEConfig,
  MixModelData,
  MixModelRow,
  MixPlanBasis,
} from '../types/manpower';
import { calculateMixModelManpower, normalizeUnifiedMixData } from '../utils/ieCalculator';

interface MixModelViewProps {
  mixData: MixModelData;
  config: IEConfig;
  onUpdateMixData: (next: MixModelData) => void;
  onResetMixData: () => void;
  onExportExcel: () => void;
}

type BlockFilter = 'all' | 'lineA' | 'unified';

export const MixModelView: React.FC<MixModelViewProps> = ({
  mixData,
  config,
  onUpdateMixData,
  onResetMixData,
  onExportExcel,
}) => {
  const { t } = useLanguage();
  const [blockFilter, setBlockFilter] = useState<BlockFilter>('all');

  const [newTargetLine, setNewTargetLine] = useState<'lineA' | 'unified'>('unified');
  const [newModelName, setNewModelName] = useState('');
  const [newCtValue, setNewCtValue] = useState(185.0);
  const [newQtyW1, setNewQtyW1] = useState(200);
  const [newQtyW2, setNewQtyW2] = useState(200);
  const [newQtyW3, setNewQtyW3] = useState(200);
  const [newQtyW4, setNewQtyW4] = useState(200);

  // What-If High-CT Simulator
  const [simCtValue, setSimCtValue] = useState(477.88);
  const [simDeltaQty, setSimDeltaQty] = useState(300);

  const normalizedMix = useMemo(() => normalizeUnifiedMixData(mixData), [mixData]);

  const weekResults = useMemo(
    () => calculateMixModelManpower(normalizedMix, config),
    [normalizedMix, config]
  );

  const onHandPerShift =
    Math.round(config.lineA.actualOnHandPerShift) +
    Math.round(config.lineB.actualOnHandPerShift);

  const simImpact = useMemo(() => {
    const w1Base = weekResults[0];
    if (!w1Base) {
      return {
        newHeadcountPerShift: 0,
        deltaPerShift: 0,
        deltaDaily: 0,
        deltaWeeklyShifts: 0,
        newCombinedCt: 0,
      };
    }

    const simMix: MixModelData = {
      ...normalizedMix,
      block1: {
        ...normalizedMix.block1,
        models: [
          ...normalizedMix.block1.models,
          {
            id: 'sim_temp_1',
            modelName: 'High-CT Sim',
            ctSec: simCtValue,
            w1: Math.max(0, simDeltaQty),
            w2: Math.max(0, simDeltaQty),
            w3: Math.max(0, simDeltaQty),
            w4: Math.max(0, simDeltaQty),
          },
        ],
      },
    };
    const simRes = calculateMixModelManpower(simMix, config)[0];
    return {
      newHeadcountPerShift: simRes.optimalHeadcountPerShift,
      deltaPerShift: simRes.optimalHeadcountPerShift - w1Base.optimalHeadcountPerShift,
      deltaDaily: simRes.optimalHeadcountDaily - w1Base.optimalHeadcountDaily,
      deltaWeeklyShifts: simRes.weeklyManShifts - w1Base.weeklyManShifts,
      newCombinedCt: simRes.combinedWeightedCtSec,
    };
  }, [normalizedMix, config, weekResults, simCtValue, simDeltaQty]);

  const handleUpdateBlockEff = (blockKey: 'lineA' | 'block1' | 'block2', efficiency: number) => {
    const clamped = Math.min(130, Math.max(20, efficiency || 20));
    onUpdateMixData({
      ...normalizedMix,
      [blockKey]: {
        ...normalizedMix[blockKey],
        efficiency: clamped,
      },
    });
  };

  const handleUpdateLineACell = (
    rowId: string,
    field: keyof Pick<MixModelRow, 'modelName' | 'ctSec' | 'w1' | 'w2' | 'w3' | 'w4'>,
    value: string | number
  ) => {
    onUpdateMixData({
      ...normalizedMix,
      lineA: {
        ...normalizedMix.lineA,
        models: normalizedMix.lineA.models.map((m) =>
          m.id === rowId ? { ...m, [field]: value } : m
        ),
      },
    });
  };

  const handleUpdateUnifiedCell = (
    rowId: string,
    field: keyof Pick<MixModelRow, 'modelName' | 'ctSec' | 'w1' | 'w2' | 'w3' | 'w4'>,
    value: string | number
  ) => {
    onUpdateMixData({
      ...normalizedMix,
      block1: {
        ...normalizedMix.block1,
        models: normalizedMix.block1.models.map((m) =>
          m.id === rowId ? { ...m, [field]: value } : m
        ),
      },
    });
  };

  const handleDeleteLineAModel = (rowIndex: number) => {
    onUpdateMixData({
      ...normalizedMix,
      lineA: {
        ...normalizedMix.lineA,
        models: normalizedMix.lineA.models.filter((_, i) => i !== rowIndex),
      },
    });
  };

  const handleDeleteUnifiedModel = (rowIndex: number) => {
    onUpdateMixData({
      ...normalizedMix,
      block1: {
        ...normalizedMix.block1,
        models: normalizedMix.block1.models.filter((_, i) => i !== rowIndex),
      },
    });
  };

  const handleAddModel = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newModelName.trim()) return;
    const stamp = Date.now();

    if (newTargetLine === 'lineA') {
      const rowA: MixModelRow = {
        id: `la_${stamp}`,
        modelName: newModelName.trim(),
        ctSec: Math.max(0, newCtValue),
        w1: Math.max(0, Math.round(newQtyW1)),
        w2: Math.max(0, Math.round(newQtyW2)),
        w3: Math.max(0, Math.round(newQtyW3)),
        w4: Math.max(0, Math.round(newQtyW4)),
      };
      onUpdateMixData({
        ...normalizedMix,
        lineA: { ...normalizedMix.lineA, models: [...normalizedMix.lineA.models, rowA] },
      });
    } else {
      const rowUnified: MixModelRow = {
        id: `b1_${stamp}`,
        modelName: newModelName.trim(),
        ctSec: Math.max(0, newCtValue),
        w1: Math.max(0, Math.round(newQtyW1)),
        w2: Math.max(0, Math.round(newQtyW2)),
        w3: Math.max(0, Math.round(newQtyW3)),
        w4: Math.max(0, Math.round(newQtyW4)),
      };
      onUpdateMixData({
        ...normalizedMix,
        block1: { ...normalizedMix.block1, models: [...normalizedMix.block1.models, rowUnified] },
      });
    }
    setNewModelName('');
  };

  const planUnitText =
    normalizedMix.planBasis === 'daily' ? t.common.unitsPerDay : t.common.unitsPerWeek;

  // Render Line A Table
  const renderLineATable = () => {
    const rows = normalizedMix.lineA.models;
    const totals = {
      w1: rows.reduce((s, m) => s + Math.max(0, m.w1), 0),
      w2: rows.reduce((s, m) => s + Math.max(0, m.w2), 0),
      w3: rows.reduce((s, m) => s + Math.max(0, m.w3), 0),
      w4: rows.reduce((s, m) => s + Math.max(0, m.w4), 0),
    };
    const weightedCt = (wKey: 'w1' | 'w2' | 'w3' | 'w4') =>
      totals[wKey] > 0
        ? rows.reduce((s, m) => s + Math.max(0, m[wKey]) * Math.max(0, m.ctSec), 0) / totals[wKey]
        : 0;

    return (
      <section className="rounded-xl bg-white border border-blue-100 overflow-hidden">
        <div className="px-5 sm:px-6 py-4 border-b border-blue-100 bg-[#F7FAFF] flex flex-col md:flex-row md:items-center md:justify-between gap-3">
          <div className="flex flex-wrap items-center gap-4">
            <h3 className="font-display text-base font-semibold text-[#004586]">
              {t.mixModel.lineATitle}
            </h3>
            <div className="flex items-center gap-2">
              <label
                htmlFor="eff-lineA"
                className="text-xs font-medium text-slate-600 whitespace-nowrap"
              >
                {t.mixModel.effLabel}
              </label>
              <input
                id="eff-lineA"
                type="number"
                min={20}
                max={130}
                step={1}
                value={normalizedMix.lineA.efficiency}
                onChange={(e) => handleUpdateBlockEff('lineA', Number(e.target.value))}
                className="w-20 px-2.5 py-1 text-right font-mono tabular-nums text-sm font-semibold rounded-lg border border-blue-200 text-slate-900 bg-white focus:outline-none focus:ring-2 focus:ring-[#005AAA]"
              />
            </div>
          </div>
          <div className="text-xs font-mono tabular-nums text-slate-600">
            {t.mixModel.weightedCtW1}:{' '}
            <span className="font-semibold text-[#005AAA]">{weightedCt('w1').toFixed(2)}s</span>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left border-collapse">
            <thead>
              <tr className="border-b border-blue-100 bg-slate-50/80 text-xs font-semibold text-slate-600">
                <th className="py-2.5 px-4 whitespace-nowrap" rowSpan={2}>
                  {t.mixModel.colModelEditable}
                </th>
                <th className="py-2.5 px-3 text-right whitespace-nowrap" rowSpan={2}>
                  {t.mixModel.colCtSingle}
                </th>
                <th className="py-2 px-3 text-center border-b border-blue-100 whitespace-nowrap" colSpan={4}>
                  {t.mixModel.colPlanHeader(planUnitText)}
                </th>
                <th className="py-2 px-3 text-center border-b border-blue-100 whitespace-nowrap" colSpan={4}>
                  {t.mixModel.colMixHeader}
                </th>
                <th className="py-2.5 px-3 text-right whitespace-nowrap" rowSpan={2}>
                  {t.common.delete}
                </th>
              </tr>
              <tr className="border-b border-blue-100 bg-slate-50/80 text-xs font-semibold text-slate-600">
                <th className="py-2 px-2 text-right">1W</th>
                <th className="py-2 px-2 text-right">2W</th>
                <th className="py-2 px-2 text-right">3W</th>
                <th className="py-2 px-2 text-right">4W</th>
                <th className="py-2 px-2 text-right">1W</th>
                <th className="py-2 px-2 text-right">2W</th>
                <th className="py-2 px-2 text-right">3W</th>
                <th className="py-2 px-2 text-right">4W</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {rows.map((row, idx) => {
                const mixPct = (wKey: 'w1' | 'w2' | 'w3' | 'w4') =>
                  totals[wKey] > 0 ? ((row[wKey] / totals[wKey]) * 100).toFixed(1) : '0.0';
                return (
                  <tr key={row.id} className="hover:bg-blue-50/35">
                    <td className="py-2 px-3">
                      <input
                        type="text"
                        value={row.modelName}
                        onChange={(e) => handleUpdateLineACell(row.id, 'modelName', e.target.value)}
                        aria-label={`Model ${row.modelName}`}
                        className="w-36 px-2 py-1 text-xs font-semibold rounded-md border border-slate-200 hover:border-blue-300 text-slate-900 bg-white focus:outline-none focus:ring-2 focus:ring-[#005AAA]"
                      />
                    </td>
                    <td className="py-2 px-3 text-right">
                      <input
                        type="number"
                        min={0}
                        step={0.01}
                        value={row.ctSec}
                        onChange={(e) =>
                          handleUpdateLineACell(row.id, 'ctSec', Math.max(0, Number(e.target.value) || 0))
                        }
                        aria-label={`${row.modelName} CT`}
                        className="w-24 px-2 py-1 text-right font-mono tabular-nums text-xs font-medium rounded-md border border-slate-300 text-slate-900 bg-white focus:outline-none focus:ring-2 focus:ring-[#005AAA]"
                      />
                    </td>
                    {(['w1', 'w2', 'w3', 'w4'] as const).map((wKey) => (
                      <td key={wKey} className="py-2 px-2 text-right">
                        <input
                          type="number"
                          min={0}
                          step={10}
                          value={row[wKey]}
                          onChange={(e) =>
                            handleUpdateLineACell(
                              row.id,
                              wKey,
                              Math.max(0, Math.round(Number(e.target.value) || 0))
                            )
                          }
                          aria-label={`${row.modelName} ${wKey}`}
                          className="w-20 px-2 py-1 text-right font-mono tabular-nums text-xs rounded-md border border-slate-300 text-slate-900 bg-white focus:outline-none focus:ring-2 focus:ring-[#005AAA]"
                        />
                      </td>
                    ))}
                    {(['w1', 'w2', 'w3', 'w4'] as const).map((wKey) => (
                      <td
                        key={`mix-${wKey}`}
                        className="py-2 px-2 text-right font-mono tabular-nums text-xs text-slate-600"
                      >
                        {mixPct(wKey)}%
                      </td>
                    ))}
                    <td className="py-2 px-3 text-right">
                      <button
                        type="button"
                        onClick={() => handleDeleteLineAModel(idx)}
                        className="p-1 rounded-md text-slate-400 hover:text-red-700 hover:bg-red-50 transition-colors"
                        aria-label={`Delete ${row.modelName}`}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
            <tfoot className="border-t border-blue-100 bg-blue-50/70 font-semibold text-xs">
              <tr>
                <td className="py-2.5 px-4 text-[#004586]">{t.mixModel.totalPlanRow}</td>
                <td className="py-2.5 px-3 text-right font-mono tabular-nums text-slate-600">
                  {t.mixModel.avgPrefix} {weightedCt('w1').toFixed(1)}s
                </td>
                <td className="py-2.5 px-2 text-right font-mono tabular-nums text-slate-900">
                  {totals.w1.toLocaleString()}
                </td>
                <td className="py-2.5 px-2 text-right font-mono tabular-nums text-slate-900">
                  {totals.w2.toLocaleString()}
                </td>
                <td className="py-2.5 px-2 text-right font-mono tabular-nums text-slate-900">
                  {totals.w3.toLocaleString()}
                </td>
                <td className="py-2.5 px-2 text-right font-mono tabular-nums text-slate-900">
                  {totals.w4.toLocaleString()}
                </td>
                <td colSpan={5} className="py-2.5 px-4 text-right text-slate-600 font-mono tabular-nums">
                  {t.mixModel.avgCtRange}: {weightedCt('w1').toFixed(1)}s · {weightedCt('w2').toFixed(1)}s ·{' '}
                  {weightedCt('w3').toFixed(1)}s · {weightedCt('w4').toFixed(1)}s
                </td>
              </tr>
            </tfoot>
          </table>
        </div>
      </section>
    );
  };

  // Render Unified Block 1 & 2 Table (Single Dataset, Single CT)
  const renderUnifiedBlock12Table = () => {
    const rows = normalizedMix.block1.models;
    const totals = {
      w1: rows.reduce((s, m) => s + Math.max(0, m.w1), 0),
      w2: rows.reduce((s, m) => s + Math.max(0, m.w2), 0),
      w3: rows.reduce((s, m) => s + Math.max(0, m.w3), 0),
      w4: rows.reduce((s, m) => s + Math.max(0, m.w4), 0),
    };

    const weightedCt = (wKey: 'w1' | 'w2' | 'w3' | 'w4') =>
      totals[wKey] > 0
        ? rows.reduce((s, m) => s + Math.max(0, m[wKey]) * Math.max(0, m.ctSec), 0) / totals[wKey]
        : 0;

    return (
      <section className="rounded-xl bg-white border border-blue-200 overflow-hidden">
        <div className="px-5 sm:px-6 py-4 border-b border-blue-100 bg-[#F3F8FF] flex flex-col xl:flex-row xl:items-center xl:justify-between gap-3">
          <div className="flex flex-wrap items-center gap-4">
            <div>
              <h3 className="font-display text-base font-semibold text-[#004586]">
                {t.mixModel.unifiedTitle}
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">{t.mixModel.unifiedBadge}</p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <div className="flex items-center gap-2">
                <label
                  htmlFor="eff-b1"
                  className="text-xs font-medium text-slate-600 whitespace-nowrap"
                >
                  {t.mixModel.effB1Label}
                </label>
                <input
                  id="eff-b1"
                  type="number"
                  min={20}
                  max={130}
                  step={1}
                  value={normalizedMix.block1.efficiency}
                  onChange={(e) => handleUpdateBlockEff('block1', Number(e.target.value))}
                  className="w-20 px-2.5 py-1 text-right font-mono tabular-nums text-sm font-semibold rounded-lg border border-blue-200 text-slate-900 bg-white focus:outline-none focus:ring-2 focus:ring-[#005AAA]"
                />
              </div>
              <div className="flex items-center gap-2">
                <label
                  htmlFor="eff-b2"
                  className="text-xs font-medium text-slate-600 whitespace-nowrap"
                >
                  {t.mixModel.effB2Label}
                </label>
                <input
                  id="eff-b2"
                  type="number"
                  min={20}
                  max={130}
                  step={1}
                  value={normalizedMix.block2.efficiency}
                  onChange={(e) => handleUpdateBlockEff('block2', Number(e.target.value))}
                  className="w-20 px-2.5 py-1 text-right font-mono tabular-nums text-sm font-semibold rounded-lg border border-blue-200 text-slate-900 bg-white focus:outline-none focus:ring-2 focus:ring-[#005AAA]"
                />
              </div>
            </div>
          </div>

          <div className="text-xs font-mono tabular-nums text-slate-600">
            {t.mixModel.weightedCtW1}:{' '}
            <span className="font-bold text-[#005AAA]">{weightedCt('w1').toFixed(2)}s</span>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left border-collapse">
            <thead>
              <tr className="border-b border-blue-100 bg-slate-50/80 text-xs font-semibold text-slate-600">
                <th className="py-2.5 px-4 whitespace-nowrap" rowSpan={2}>
                  {t.mixModel.colModelEditable}
                </th>
                <th className="py-2.5 px-3 text-right whitespace-nowrap" rowSpan={2}>
                  {t.mixModel.colCtSingle}
                </th>
                <th className="py-2 px-3 text-center border-b border-blue-100 whitespace-nowrap" colSpan={4}>
                  {t.mixModel.colPlanHeader(planUnitText)}
                </th>
                <th className="py-2 px-3 text-center border-b border-blue-100 whitespace-nowrap" colSpan={4}>
                  {t.mixModel.colMixHeader}
                </th>
                <th className="py-2.5 px-3 text-right whitespace-nowrap" rowSpan={2}>
                  {t.common.delete}
                </th>
              </tr>
              <tr className="border-b border-blue-100 bg-slate-50/80 text-xs font-semibold text-slate-600">
                <th className="py-2 px-2 text-right">1W</th>
                <th className="py-2 px-2 text-right">2W</th>
                <th className="py-2 px-2 text-right">3W</th>
                <th className="py-2 px-2 text-right">4W</th>
                <th className="py-2 px-2 text-right">1W</th>
                <th className="py-2 px-2 text-right">2W</th>
                <th className="py-2 px-2 text-right">3W</th>
                <th className="py-2 px-2 text-right">4W</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {rows.map((row, idx) => {
                const mixPct = (wKey: 'w1' | 'w2' | 'w3' | 'w4') =>
                  totals[wKey] > 0 ? ((row[wKey] / totals[wKey]) * 100).toFixed(1) : '0.0';

                return (
                  <tr key={row.id} className="hover:bg-blue-50/35">
                    <td className="py-2 px-3">
                      <input
                        type="text"
                        value={row.modelName}
                        onChange={(e) => handleUpdateUnifiedCell(row.id, 'modelName', e.target.value)}
                        aria-label={`Unified model ${row.modelName}`}
                        className="w-36 px-2 py-1 text-xs font-semibold rounded-md border border-slate-200 hover:border-blue-300 text-slate-900 bg-white focus:outline-none focus:ring-2 focus:ring-[#005AAA]"
                      />
                    </td>
                    <td className="py-2 px-3 text-right">
                      <input
                        type="number"
                        min={0}
                        step={0.01}
                        value={row.ctSec}
                        onChange={(e) =>
                          handleUpdateUnifiedCell(row.id, 'ctSec', Math.max(0, Number(e.target.value) || 0))
                        }
                        aria-label={`${row.modelName} CT`}
                        className="w-24 px-2 py-1 text-right font-mono tabular-nums text-xs font-medium rounded-md border border-slate-300 text-slate-900 bg-white focus:outline-none focus:ring-2 focus:ring-[#005AAA]"
                      />
                    </td>
                    {(['w1', 'w2', 'w3', 'w4'] as const).map((wKey) => (
                      <td key={wKey} className="py-2 px-2 text-right">
                        <input
                          type="number"
                          min={0}
                          step={10}
                          value={row[wKey]}
                          onChange={(e) =>
                            handleUpdateUnifiedCell(
                              row.id,
                              wKey,
                              Math.max(0, Math.round(Number(e.target.value) || 0))
                            )
                          }
                          aria-label={`${row.modelName} ${wKey}`}
                          className="w-20 px-2 py-1 text-right font-mono tabular-nums text-xs rounded-md border border-slate-300 text-slate-900 bg-white focus:outline-none focus:ring-2 focus:ring-[#005AAA]"
                        />
                      </td>
                    ))}
                    {(['w1', 'w2', 'w3', 'w4'] as const).map((wKey) => (
                      <td
                        key={`mix-${wKey}`}
                        className="py-2 px-2 text-right font-mono tabular-nums text-xs text-slate-600"
                      >
                        {mixPct(wKey)}%
                      </td>
                    ))}
                    <td className="py-2 px-3 text-right">
                      <button
                        type="button"
                        onClick={() => handleDeleteUnifiedModel(idx)}
                        className="p-1 rounded-md text-slate-400 hover:text-red-700 hover:bg-red-50 transition-colors"
                        aria-label={`Delete ${row.modelName}`}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
            <tfoot className="border-t border-blue-100 bg-blue-50/70 font-semibold text-xs">
              <tr>
                <td className="py-2.5 px-4 text-[#004586]">{t.mixModel.totalPlanRow}</td>
                <td className="py-2.5 px-3 text-right font-mono tabular-nums text-[#005AAA]">
                  {t.mixModel.avgPrefix} {weightedCt('w1').toFixed(1)}s
                </td>
                <td className="py-2.5 px-2 text-right font-mono tabular-nums text-slate-900">
                  {totals.w1.toLocaleString()}
                </td>
                <td className="py-2.5 px-2 text-right font-mono tabular-nums text-slate-900">
                  {totals.w2.toLocaleString()}
                </td>
                <td className="py-2.5 px-2 text-right font-mono tabular-nums text-slate-900">
                  {totals.w3.toLocaleString()}
                </td>
                <td className="py-2.5 px-2 text-right font-mono tabular-nums text-slate-900">
                  {totals.w4.toLocaleString()}
                </td>
                <td colSpan={5} className="py-2.5 px-4 text-right text-slate-600 font-mono tabular-nums">
                  {t.mixModel.avgCtRange}: {weightedCt('w1').toFixed(1)}s · {weightedCt('w2').toFixed(1)}s ·{' '}
                  {weightedCt('w3').toFixed(1)}s · {weightedCt('w4').toFixed(1)}s
                </td>
              </tr>
            </tfoot>
          </table>
        </div>
      </section>
    );
  };

  return (
    <div className="space-y-6">
      {/* Control Header */}
      <section className="rounded-xl bg-white border border-blue-100 p-5 sm:p-6">
        <div className="flex flex-col xl:flex-row xl:items-center xl:justify-between gap-4">
          <div>
            <h2 className="font-display text-base font-semibold text-[#004586]">
              {t.mixModel.title}
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">{t.mixModel.subtitle}</p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-1 p-1 bg-blue-50/90 rounded-lg">
              {(
                [
                  { id: 'all', label: t.mixModel.filterAll },
                  { id: 'lineA', label: t.mixModel.filterLineA },
                  { id: 'unified', label: t.mixModel.filterUnified },
                ] as { id: BlockFilter; label: string }[]
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setBlockFilter(opt.id)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                    blockFilter === opt.id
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
                  { id: 'daily', label: t.mixModel.basisDaily },
                  { id: 'weekly', label: t.mixModel.basisWeekly },
                ] as { id: MixPlanBasis; label: string }[]
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => onUpdateMixData({ ...normalizedMix, planBasis: opt.id })}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                    normalizedMix.planBasis === opt.id
                      ? 'bg-white text-[#005AAA] font-semibold shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-2">
              <label htmlFor="mix-workdays" className="text-xs font-medium text-slate-600">
                {t.mixModel.workdaysLabel}
              </label>
              <select
                id="mix-workdays"
                value={normalizedMix.workingDaysPerWeek}
                onChange={(e) =>
                  onUpdateMixData({
                    ...normalizedMix,
                    workingDaysPerWeek: Number(e.target.value) || 6,
                  })
                }
                className="px-2.5 py-1.5 rounded-lg border border-blue-200 text-xs font-mono text-slate-900 bg-white"
              >
                <option value={5}>{t.mixModel.workdaysOption(5)}</option>
                <option value={6}>{t.mixModel.workdaysOption(6)}</option>
                <option value={7}>{t.mixModel.workdaysOption(7)}</option>
              </select>
            </div>

            <button
              type="button"
              onClick={onResetMixData}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-blue-200 text-xs font-medium text-[#004586] hover:bg-blue-50 whitespace-nowrap shrink-0"
            >
              <RotateCcw className="w-3.5 h-3.5 text-[#005AAA]" />
              <span>{t.mixModel.resetBtn}</span>
            </button>

            <button
              type="button"
              onClick={onExportExcel}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-[#005AAA] text-white text-xs font-medium hover:bg-[#004586] whitespace-nowrap shrink-0"
            >
              <Download className="w-3.5 h-3.5" />
              <span>{t.mixModel.exportBtn}</span>
            </button>
          </div>
        </div>
      </section>

      {/* 4-Week Mix-Model Manpower Summary Table */}
      <section className="rounded-xl bg-white border border-blue-100 overflow-hidden">
        <div className="px-5 sm:px-6 py-4 border-b border-blue-100 bg-[#F7FAFF]">
          <h3 className="font-display text-base font-semibold text-[#004586]">
            {t.mixModel.summaryTitle}
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">
            {t.mixModel.summaryDesc(
              normalizedMix.lineA.models.length,
              normalizedMix.block1.models.length
            )}
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left border-collapse">
            <thead>
              <tr className="border-b border-blue-100 bg-slate-50/70 text-xs font-semibold text-slate-600">
                <th className="py-3 px-4 sm:px-6 whitespace-nowrap">{t.mixModel.colWeek}</th>
                <th className="py-3 px-3 text-right whitespace-nowrap">{t.mixModel.colLineAPlan}</th>
                <th className="py-3 px-3 text-right whitespace-nowrap">{t.mixModel.colLineAMp}</th>
                <th className="py-3 px-3 text-right whitespace-nowrap">{t.mixModel.colBlock12Plan}</th>
                <th className="py-3 px-3 text-right whitespace-nowrap">{t.mixModel.colCombinedCt}</th>
                <th className="py-3 px-3 text-right whitespace-nowrap">{t.mixModel.colCtFactor}</th>
                <th className="py-3 px-3 text-right whitespace-nowrap">{t.mixModel.colMpShift}</th>
                <th className="py-3 px-3 text-right whitespace-nowrap">{t.mixModel.colMpDay}</th>
                <th className="py-3 px-3 text-right whitespace-nowrap">{t.mixModel.colManShifts}</th>
                <th className="py-3 px-3 text-right whitespace-nowrap">{t.mixModel.colDeltaW1}</th>
                <th className="py-3 px-4 sm:px-6 text-right whitespace-nowrap">
                  {t.mixModel.colVsOnHand(onHandPerShift)}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {weekResults.map((r) => (
                <tr key={r.weekKey} className="hover:bg-blue-50/35">
                  <td className="py-3 px-4 sm:px-6 font-mono font-semibold text-[#004586]">
                    {r.weekLabel}
                  </td>
                  <td className="py-3 px-3 text-right font-mono tabular-nums text-slate-700">
                    {r.lineA.totalPlanDaily.toLocaleString()}
                  </td>
                  <td className="py-3 px-3 text-right font-mono tabular-nums font-medium text-[#0284C7]">
                    {r.lineA.optimalHeadcountPerShift.toLocaleString()}
                  </td>
                  <td className="py-3 px-3 text-right font-mono tabular-nums text-slate-800">
                    {r.totalPlanDaily.toLocaleString()}
                  </td>
                  <td className="py-3 px-3 text-right font-mono tabular-nums text-slate-900 font-medium">
                    {r.combinedWeightedCtSec.toFixed(2)}s
                  </td>
                  <td
                    className={`py-3 px-3 text-right font-mono tabular-nums font-medium ${
                      r.ctRatioVsBaseline > 1.02
                        ? 'text-amber-700'
                        : r.ctRatioVsBaseline < 0.98
                          ? 'text-emerald-700'
                          : 'text-slate-700'
                    }`}
                  >
                    {r.ctRatioVsBaseline.toFixed(3)}x
                  </td>
                  <td className="py-3 px-3 text-right font-mono tabular-nums font-semibold text-[#005AAA]">
                    {r.optimalHeadcountPerShift.toLocaleString()}
                  </td>
                  <td className="py-3 px-3 text-right font-mono tabular-nums text-slate-900 font-medium">
                    {r.optimalHeadcountDaily.toLocaleString()}
                  </td>
                  <td className="py-3 px-3 text-right font-mono tabular-nums text-slate-700">
                    {r.weeklyManShifts.toLocaleString()} ({Math.round(r.weeklyManHours).toLocaleString()}h)
                  </td>
                  <td
                    className={`py-3 px-3 text-right font-mono tabular-nums font-semibold ${
                      r.deltaFromW1PerShift > 0
                        ? 'text-red-700'
                        : r.deltaFromW1PerShift < 0
                          ? 'text-emerald-700'
                          : 'text-slate-500'
                    }`}
                  >
                    {r.deltaFromW1PerShift > 0
                      ? `+${r.deltaFromW1PerShift} ${t.common.peoplePerShift}`
                      : r.deltaFromW1PerShift < 0
                        ? `${r.deltaFromW1PerShift} ${t.common.peoplePerShift}`
                        : 'Baseline'}
                  </td>
                  <td
                    className={`py-3 px-4 sm:px-6 text-right font-mono tabular-nums font-semibold ${
                      r.isShortageAlert
                        ? 'text-red-700'
                        : r.deltaFromOnHandPerShift < 0
                          ? 'text-amber-700'
                          : 'text-emerald-700'
                    }`}
                  >
                    {r.deltaFromOnHandPerShift >= 0 ? '+' : ''}
                    {r.deltaFromOnHandPerShift.toLocaleString()} {t.common.peoplePerShift}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* What-If High-CT Model Add/Reduce Simulator */}
      <section className="rounded-xl bg-white border border-blue-100 p-5 sm:p-6">
        <div className="pb-4 border-b border-blue-100">
          <h3 className="font-display text-base font-semibold text-[#004586]">
            {t.mixModel.simTitle}
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">{t.mixModel.simDesc}</p>
        </div>

        <div className="mt-4 grid grid-cols-1 lg:grid-cols-12 gap-5 items-center">
          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="sim-ct1" className="block text-xs font-medium text-slate-600 mb-1">
                {t.mixModel.colCtSingle}
              </label>
              <input
                id="sim-ct1"
                type="number"
                min={0}
                step={0.01}
                value={simCtValue}
                onChange={(e) => setSimCtValue(Math.max(0, Number(e.target.value) || 0))}
                className="w-full px-3 py-2 rounded-lg border border-blue-200 font-mono tabular-nums text-sm text-slate-900"
              />
            </div>
            <div>
              <label htmlFor="sim-qty" className="block text-xs font-medium text-slate-600 mb-1">
                {t.mixModel.simQty(planUnitText)}
              </label>
              <input
                id="sim-qty"
                type="number"
                min={0}
                step={50}
                value={simDeltaQty}
                onChange={(e) => setSimDeltaQty(Math.max(0, Number(e.target.value) || 0))}
                className="w-full px-3 py-2 rounded-lg border border-blue-200 font-mono tabular-nums text-sm text-slate-900"
              />
            </div>
          </div>

          <div className="lg:col-span-5 rounded-lg border border-blue-100 bg-[#F7FAFF] p-4 grid grid-cols-3 gap-3 text-center">
            <div>
              <div className="text-xs text-slate-500">{t.mixModel.simAdjust}</div>
              <div
                className={`mt-1 font-mono tabular-nums text-lg font-bold ${
                  simImpact.deltaPerShift > 0
                    ? 'text-red-700'
                    : simImpact.deltaPerShift < 0
                      ? 'text-emerald-700'
                      : 'text-slate-800'
                }`}
              >
                {simImpact.deltaPerShift >= 0 ? '+' : ''}
                {simImpact.deltaPerShift.toLocaleString()} {t.common.peoplePerShift}
              </div>
            </div>
            <div>
              <div className="text-xs text-slate-500">{t.mixModel.simDailyTotal}</div>
              <div className="mt-1 font-mono tabular-nums text-lg font-semibold text-slate-900">
                {simImpact.deltaDaily >= 0 ? '+' : ''}
                {simImpact.deltaDaily.toLocaleString()} {t.common.peoplePerDay}
              </div>
            </div>
            <div>
              <div className="text-xs text-slate-500">{t.mixModel.simNewCt}</div>
              <div className="mt-1 font-mono tabular-nums text-lg font-semibold text-[#005AAA]">
                {simImpact.newCombinedCt.toFixed(1)}s
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Line A Table & Unified Block 1+2 Table */}
      {(blockFilter === 'all' || blockFilter === 'lineA') && renderLineATable()}
      {(blockFilter === 'all' || blockFilter === 'unified') && renderUnifiedBlock12Table()}

      {/* Add New Model Form */}
      <section className="rounded-xl bg-white border border-blue-100 p-5 sm:p-6">
        <h3 className="font-display text-base font-semibold text-[#004586] pb-3 border-b border-blue-100">
          {t.mixModel.addTitle}
        </h3>
        <form onSubmit={handleAddModel} className="mt-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-8 gap-3 items-end">
          <div>
            <label htmlFor="new-target-line" className="block text-xs font-medium text-slate-600 mb-1">
              {t.mixModel.addLineGroup}
            </label>
            <select
              id="new-target-line"
              value={newTargetLine}
              onChange={(e) => setNewTargetLine(e.target.value as 'lineA' | 'unified')}
              className="w-full px-2.5 py-2 rounded-lg border border-blue-200 text-xs font-medium text-slate-900 bg-white focus:outline-none focus:ring-2 focus:ring-[#005AAA]"
            >
              <option value="lineA">{t.mixModel.addOptLineA}</option>
              <option value="unified">{t.mixModel.addOptUnified}</option>
            </select>
          </div>
          <div className="lg:col-span-2">
            <label htmlFor="new-model-name" className="block text-xs font-medium text-slate-600 mb-1">
              {t.mixModel.addModelName}
            </label>
            <input
              id="new-model-name"
              type="text"
              required
              placeholder={t.mixModel.addModelPlaceholder}
              value={newModelName}
              onChange={(e) => setNewModelName(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-blue-200 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#005AAA]"
            />
          </div>
          <div>
            <label htmlFor="new-ct1" className="block text-xs font-medium text-slate-600 mb-1">
              {t.mixModel.colCtSingle}
            </label>
            <input
              id="new-ct1"
              type="number"
              min={0}
              step={0.01}
              value={newCtValue}
              onChange={(e) => setNewCtValue(Number(e.target.value) || 0)}
              className="w-full px-2.5 py-2 rounded-lg border border-blue-200 font-mono tabular-nums text-sm text-slate-900"
            />
          </div>
          <div>
            <label htmlFor="new-w1" className="block text-xs font-medium text-slate-600 mb-1">
              1W Plan
            </label>
            <input
              id="new-w1"
              type="number"
              min={0}
              value={newQtyW1}
              onChange={(e) => setNewQtyW1(Number(e.target.value) || 0)}
              className="w-full px-2.5 py-2 rounded-lg border border-blue-200 font-mono tabular-nums text-sm text-slate-900"
            />
          </div>
          <div>
            <label htmlFor="new-w2" className="block text-xs font-medium text-slate-600 mb-1">
              2W Plan
            </label>
            <input
              id="new-w2"
              type="number"
              min={0}
              value={newQtyW2}
              onChange={(e) => setNewQtyW2(Number(e.target.value) || 0)}
              className="w-full px-2.5 py-2 rounded-lg border border-blue-200 font-mono tabular-nums text-sm text-slate-900"
            />
          </div>
          <div className="grid grid-cols-2 gap-1.5">
            <div>
              <label htmlFor="new-w3" className="block text-xs font-medium text-slate-600 mb-1">
                3W
              </label>
              <input
                id="new-w3"
                type="number"
                min={0}
                value={newQtyW3}
                onChange={(e) => setNewQtyW3(Number(e.target.value) || 0)}
                className="w-full px-2 py-2 rounded-lg border border-blue-200 font-mono tabular-nums text-xs text-slate-900"
              />
            </div>
            <div>
              <label htmlFor="new-w4" className="block text-xs font-medium text-slate-600 mb-1">
                4W
              </label>
              <input
                id="new-w4"
                type="number"
                min={0}
                value={newQtyW4}
                onChange={(e) => setNewQtyW4(Number(e.target.value) || 0)}
                className="w-full px-2 py-2 rounded-lg border border-blue-200 font-mono tabular-nums text-xs text-slate-900"
              />
            </div>
          </div>
          <button
            type="submit"
            className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg bg-[#005AAA] text-white text-sm font-medium hover:bg-[#004586] transition-colors whitespace-nowrap shrink-0"
          >
            <Plus className="w-4 h-4" />
            <span>{t.mixModel.addBtn}</span>
          </button>
        </form>
      </section>
    </div>
  );
};
