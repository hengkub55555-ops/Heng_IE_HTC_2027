import React from 'react';
import { AlertTriangle, CheckCircle2, ShieldAlert } from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext';
import { FactoryCalculationResult, IEConfig } from '../types/manpower';

interface ShortageAlertBannerProps {
  config: IEConfig;
  result: FactoryCalculationResult;
  onNavigateToLines?: () => void;
}

export const ShortageAlertBanner: React.FC<ShortageAlertBannerProps> = ({
  config,
  result,
  onNavigateToLines,
}) => {
  const { t } = useLanguage();

  if (!result.isShortageAlert && !result.isCapacityAlert) {
    return (
      <div className="rounded-xl border border-emerald-200 bg-emerald-50/80 px-5 py-3.5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div className="flex items-start sm:items-center gap-3">
          <CheckCircle2 className="w-5 h-5 text-emerald-700 shrink-0 mt-0.5 sm:mt-0" />
          <div className="text-sm text-emerald-950">
            <span className="font-semibold">{t.alerts.nominalTitle}</span>
            <span className="mx-2 text-emerald-400" aria-hidden="true">
              ·
            </span>
            <span className="text-emerald-800">{result.recommendedAction}</span>
          </div>
        </div>
        <div className="text-xs font-mono tabular-nums text-emerald-800 whitespace-nowrap shrink-0">
          {t.alerts.varianceLabel}: {result.totalVariancePerShift >= 0 ? '+' : ''}
          {result.totalVariancePerShift} {t.common.peoplePerShift}
        </div>
      </div>
    );
  }

  const isCritical =
    result.isShortageAlert || result.lineA.isCapacityExceeded || result.lineB.isCapacityExceeded;

  return (
    <div
      role="alert"
      className={`rounded-xl border px-5 py-4 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 ${
        isCritical
          ? 'border-red-200 bg-red-50/85 text-red-950'
          : 'border-amber-200 bg-amber-50/85 text-amber-950'
      }`}
    >
      <div className="flex items-start gap-3.5">
        {isCritical ? (
          <ShieldAlert className="w-5 h-5 text-red-700 shrink-0 mt-0.5" />
        ) : (
          <AlertTriangle className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
        )}
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2 text-sm font-semibold">
            <span>
              {result.isShortageAlert ? t.alerts.criticalShortage : t.alerts.warningCapacity}
            </span>
            <span className={isCritical ? 'text-red-400' : 'text-amber-400'} aria-hidden="true">
              ·
            </span>
            <span className="font-mono tabular-nums text-xs font-medium">
              {t.alerts.threshold}: {config.shortageThresholdPeople} {t.common.peoplePerShift} (
              {config.shortageThresholdPercent}%)
            </span>
          </div>
          <ul className="text-sm space-y-0.5">
            {result.alertReasons.map((reason, index) => (
              <li key={index} className={isCritical ? 'text-red-800' : 'text-amber-800'}>
                {reason}
              </li>
            ))}
          </ul>
          <p className={`text-xs font-medium pt-0.5 ${isCritical ? 'text-red-900' : 'text-amber-900'}`}>
            {t.alerts.recommendedPrefix}: {result.recommendedAction}
          </p>
        </div>
      </div>

      {onNavigateToLines && (
        <button
          type="button"
          onClick={onNavigateToLines}
          className={`px-4 py-2 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
            isCritical
              ? 'bg-red-700 text-white hover:bg-red-800'
              : 'bg-amber-700 text-white hover:bg-amber-800'
          }`}
        >
          {t.alerts.adjustBtn}
        </button>
      )}
    </div>
  );
};
