import React from 'react';
import { RotateCcw } from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext';
import { FactoryCalculationResult, IEConfig } from '../types/manpower';

interface StandardsSettingsViewProps {
  config: IEConfig;
  result: FactoryCalculationResult;
  onUpdateConfig: (updater: (prev: IEConfig) => IEConfig) => void;
  onToggleAutoSave: (enabled: boolean) => void;
  onResetBaseline: () => void;
}

export const StandardsSettingsView: React.FC<StandardsSettingsViewProps> = ({
  config,
  result,
  onUpdateConfig,
  onToggleAutoSave,
  onResetBaseline,
}) => {
  const { t } = useLanguage();

  return (
    <div className="space-y-6">
      <div className="rounded-xl bg-white border border-blue-100 p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="font-display text-base font-semibold text-[#004586]">
            {t.standards.autoSaveTitle}
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">{t.standards.autoSaveDesc}</p>
        </div>
        <div className="flex items-center gap-1 p-1 bg-blue-50/90 rounded-lg shrink-0 self-start sm:self-auto">
          <button
            type="button"
            onClick={() => onToggleAutoSave(true)}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
              config.autoSaveMode
                ? 'bg-[#005AAA] text-white shadow-sm'
                : 'text-[#004586] hover:bg-white/70'
            }`}
          >
            {t.standards.autoSaveOn}
          </button>
          <button
            type="button"
            onClick={() => onToggleAutoSave(false)}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
              !config.autoSaveMode
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            {t.standards.autoSaveOff}
          </button>
        </div>
      </div>

      <div className="rounded-xl bg-white border border-blue-100 p-5 sm:p-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pb-4 border-b border-blue-100">
          <div>
            <h2 className="font-display text-base font-semibold text-[#004586]">
              {t.standards.paramsTitle}
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">{t.standards.paramsDesc}</p>
          </div>
          <button
            type="button"
            onClick={onResetBaseline}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-blue-200 text-xs font-medium text-[#004586] hover:bg-blue-50 transition-colors whitespace-nowrap shrink-0"
          >
            <RotateCcw className="w-3.5 h-3.5 text-[#005AAA]" />
            <span>{t.standards.resetAllBtn}</span>
          </button>
        </div>

        <div className="mt-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <div>
            <label htmlFor="std-plan" className="block text-xs font-medium text-slate-600 mb-1.5">
              {t.standards.planLabel}
            </label>
            <input
              id="std-plan"
              type="number"
              min={100}
              step={50}
              value={config.productionPlan}
              onChange={(e) =>
                onUpdateConfig((prev) => ({
                  ...prev,
                  productionPlan: Math.max(0, Number(e.target.value) || 0),
                }))
              }
              className="w-full px-3 py-2 rounded-lg border border-blue-200 font-mono tabular-nums text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#005AAA]"
            />
          </div>

          <div>
            <label htmlFor="std-upph" className="block text-xs font-medium text-slate-600 mb-1.5">
              {t.standards.upphLabel}
            </label>
            <input
              id="std-upph"
              type="number"
              min={0.01}
              max={5}
              step={0.01}
              value={config.upphTarget}
              onChange={(e) =>
                onUpdateConfig((prev) => ({
                  ...prev,
                  upphTarget: Math.max(0.01, Number(e.target.value) || 0.21),
                }))
              }
              className="w-full px-3 py-2 rounded-lg border border-blue-200 font-mono tabular-nums text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#005AAA]"
            />
          </div>

          <div>
            <label htmlFor="std-shift-hours" className="block text-xs font-medium text-slate-600 mb-1.5">
              {t.standards.shiftHoursLabel}
            </label>
            <input
              id="std-shift-hours"
              type="number"
              min={1}
              max={24}
              step={0.5}
              value={config.shiftHours}
              onChange={(e) =>
                onUpdateConfig((prev) => ({
                  ...prev,
                  shiftHours: Math.max(1, Number(e.target.value) || 10.5),
                }))
              }
              className="w-full px-3 py-2 rounded-lg border border-blue-200 font-mono tabular-nums text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#005AAA]"
            />
          </div>

          <div>
            <label htmlFor="std-shifts-day" className="block text-xs font-medium text-slate-600 mb-1.5">
              {t.standards.shiftsDayLabel(result.totalProductionHours)}
            </label>
            <input
              id="std-shifts-day"
              type="number"
              min={1}
              max={3}
              step={1}
              value={config.shiftsPerDay}
              onChange={(e) =>
                onUpdateConfig((prev) => ({
                  ...prev,
                  shiftsPerDay: Math.min(3, Math.max(1, Math.round(Number(e.target.value) || 2))),
                }))
              }
              className="w-full px-3 py-2 rounded-lg border border-blue-200 font-mono tabular-nums text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#005AAA]"
            />
          </div>

          <div>
            <label htmlFor="std-uph-a" className="block text-xs font-medium text-slate-600 mb-1.5">
              {t.standards.uphALabel}
            </label>
            <input
              id="std-uph-a"
              type="number"
              min={10}
              step={1}
              value={config.lineA.nominalUph}
              onChange={(e) =>
                onUpdateConfig((prev) => ({
                  ...prev,
                  lineA: { ...prev.lineA, nominalUph: Math.max(1, Number(e.target.value) || 172) },
                }))
              }
              className="w-full px-3 py-2 rounded-lg border border-blue-200 font-mono tabular-nums text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#005AAA]"
            />
          </div>

          <div>
            <label htmlFor="std-uph-b" className="block text-xs font-medium text-slate-600 mb-1.5">
              {t.standards.uphBLabel}
            </label>
            <input
              id="std-uph-b"
              type="number"
              min={10}
              step={1}
              value={config.lineB.nominalUph}
              onChange={(e) =>
                onUpdateConfig((prev) => ({
                  ...prev,
                  lineB: { ...prev.lineB, nominalUph: Math.max(1, Number(e.target.value) || 120) },
                }))
              }
              className="w-full px-3 py-2 rounded-lg border border-blue-200 font-mono tabular-nums text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#005AAA]"
            />
          </div>
        </div>
      </div>

      {/* Shortage Alert Thresholds */}
      <div className="rounded-xl bg-white border border-blue-100 p-5 sm:p-6">
        <div className="pb-4 border-b border-blue-100">
          <h2 className="font-display text-base font-semibold text-[#004586]">
            {t.standards.alertsTitle}
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">{t.standards.alertsDesc}</p>
        </div>

        <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-6">
          <div>
            <label htmlFor="alert-people" className="block text-xs font-medium text-slate-600 mb-1.5">
              {t.standards.alertPeopleLabel}
            </label>
            <input
              id="alert-people"
              type="number"
              min={0}
              step={1}
              value={config.shortageThresholdPeople}
              onChange={(e) =>
                onUpdateConfig((prev) => ({
                  ...prev,
                  shortageThresholdPeople: Math.max(0, Number(e.target.value) || 0),
                }))
              }
              className="w-full px-3 py-2 rounded-lg border border-blue-200 font-mono tabular-nums text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#005AAA]"
            />
            <p className="text-xs text-slate-500 mt-1">
              {t.standards.alertPeopleHint(config.shortageThresholdPeople * config.shiftsPerDay)}
            </p>
          </div>

          <div>
            <label htmlFor="alert-percent" className="block text-xs font-medium text-slate-600 mb-1.5">
              {t.standards.alertPctLabel}
            </label>
            <input
              id="alert-percent"
              type="number"
              min={0}
              max={50}
              step={0.5}
              value={config.shortageThresholdPercent}
              onChange={(e) =>
                onUpdateConfig((prev) => ({
                  ...prev,
                  shortageThresholdPercent: Math.max(0, Number(e.target.value) || 0),
                }))
              }
              className="w-full px-3 py-2 rounded-lg border border-blue-200 font-mono tabular-nums text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#005AAA]"
            />
          </div>

          <div>
            <label htmlFor="alert-util" className="block text-xs font-medium text-slate-600 mb-1.5">
              {t.standards.alertUtilLabel}
            </label>
            <input
              id="alert-util"
              type="number"
              min={50}
              max={120}
              step={1}
              value={config.capacityWarningPercent}
              onChange={(e) =>
                onUpdateConfig((prev) => ({
                  ...prev,
                  capacityWarningPercent: Math.max(50, Number(e.target.value) || 95),
                }))
              }
              className="w-full px-3 py-2 rounded-lg border border-blue-200 font-mono tabular-nums text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#005AAA]"
            />
          </div>
        </div>
      </div>

      {/* IE Formula Reference Card */}
      <div className="rounded-xl bg-white border border-blue-100 p-5 sm:p-6">
        <h2 className="font-display text-base font-semibold text-[#004586] pb-3 border-b border-blue-100">
          {t.standards.formulaTitle}
        </h2>
        <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-4 text-xs text-slate-600 leading-relaxed">
          <div className="space-y-1.5">
            <div className="font-semibold text-slate-900">{t.standards.formula1Title}</div>
            <div className="font-mono text-[#004586]">CT = 3,600 / (Nominal UPH × Eff%)</div>
            <div className="font-mono text-[#004586]">TT = (Total Production Hours × 3,600) / Production Plan</div>
          </div>
          <div className="space-y-1.5">
            <div className="font-semibold text-slate-900">{t.standards.formula2Title}</div>
            <div className="font-mono text-[#004586]">Effective UPPH = UPPH Target × (Eff% / 100)</div>
            <div className="font-mono text-[#004586]">MP/Shift = ceil(Plan / (Effective UPPH × Total Hours))</div>
            <div className="font-mono text-[#004586]">Daily MP = MP/Shift × Shifts/Day</div>
          </div>
        </div>
      </div>
    </div>
  );
};
