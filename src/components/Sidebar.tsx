import React from 'react';
import {
  AlertTriangle,
  BarChart2,
  BarChart3,
  Building2,
  Calculator,
  CalendarRange,
  ClipboardCheck,
  Gauge,
  GitBranch,
  Globe,
  Layers,
  Sliders,
  Table2,
  TrendingUp,
  X,
} from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext';
import { AppLanguage } from '../i18n/translations';
import { FactoryCalculationResult, IEConfig } from '../types/manpower';

export type ActiveTab =
  | 'dashboard'
  | 'overview'
  | 'leaveControl'
  | 'outlook'
  | 'simulation'
  | 'innovation'
  | 'flowchart'
  | 'mixModel'
  | 'stdManpower'
  | 'lines'
  | 'history'
  | 'standards';

interface SidebarProps {
  activeTab: ActiveTab;
  onSelectTab: (tab: ActiveTab) => void;
  config: IEConfig;
  result: FactoryCalculationResult;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

const NAV_ICONS: Record<ActiveTab, React.ComponentType<{ className?: string }>> = {
  dashboard: BarChart3,
  overview: Building2,
  leaveControl: ClipboardCheck,
  outlook: CalendarRange,
  simulation: BarChart2,
  innovation: Gauge,
  flowchart: GitBranch,
  mixModel: Layers,
  stdManpower: Table2,
  lines: Sliders,
  history: TrendingUp,
  standards: Calculator,
};

const LANG_OPTIONS: { id: AppLanguage; label: string }[] = [
  { id: 'th', label: 'ไทย' },
  { id: 'zh', label: '中文' },
  { id: 'en', label: 'EN' },
];

export const Sidebar: React.FC<SidebarProps> = ({
  activeTab,
  onSelectTab,
  config,
  result,
  mobileOpen,
  onCloseMobile,
}) => {
  const { lang, setLang, t } = useLanguage();

  const navOrder: ActiveTab[] = [
    'dashboard',
    'overview',
    'leaveControl',
    'outlook',
    'simulation',
    'innovation',
    'flowchart',
    'mixModel',
    'stdManpower',
    'lines',
    'history',
    'standards',
  ];

  const sidebarContent = (
    <div className="flex h-full flex-col justify-between bg-white border-r border-blue-100">
      <div>
        {/* Haier Blue Slide Brand Header */}
        <div className="haier-slide-header-bar text-white px-4 py-4">
          <div className="flex items-center justify-between gap-2">
            <span className="font-display text-lg font-bold tracking-tight whitespace-nowrap truncate">
              {t.brandTitle}
            </span>
            <button
              type="button"
              onClick={onCloseMobile}
              className="lg:hidden p-1.5 rounded-md text-white/80 hover:text-white hover:bg-white/15"
              aria-label="Close navigation"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
          <div className="mt-1 text-xs text-sky-100 font-medium tracking-wide">
            {t.brandSupportTag}
          </div>
        </div>

        {/* 3-Language Switcher (Thai / Chinese / English) */}
        <div className="px-4 pt-4 pb-3 border-b border-blue-100/80 bg-[#F7FAFF]">
          <div className="flex items-center gap-1.5 text-xs font-medium text-[#005AAA] mb-2">
            <Globe className="w-3.5 h-3.5 shrink-0" />
            <span>{t.languageLabel}</span>
          </div>
          <div className="grid grid-cols-3 gap-1 p-1 bg-blue-100/70 rounded-lg" role="group" aria-label="Language selector">
            {LANG_OPTIONS.map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setLang(opt.id)}
                className={`py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 ${
                  lang === opt.id
                    ? 'bg-[#005AAA] text-white shadow-sm'
                    : 'text-[#004586] hover:bg-white/70'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        <nav className="px-3 mt-4 space-y-1" aria-label="Main navigation">
          {navOrder.map((tabId) => {
            const Icon = NAV_ICONS[tabId];
            const item = t.nav[tabId];
            const isActive = activeTab === tabId;
            return (
              <button
                key={tabId}
                type="button"
                onClick={() => {
                  onSelectTab(tabId);
                  onCloseMobile();
                }}
                className={`w-full flex items-start gap-3 px-3 py-2.5 rounded-lg text-left transition-colors duration-150 ${
                  isActive
                    ? 'bg-[#005AAA] text-white'
                    : 'text-slate-600 hover:bg-blue-50/80 hover:text-[#004586]'
                }`}
              >
                <Icon
                  className={`w-4 h-4 mt-0.5 shrink-0 ${
                    isActive ? 'text-sky-100' : 'text-[#005AAA]/70'
                  }`}
                />
                <div className="min-w-0">
                  <div className="text-sm font-semibold leading-snug whitespace-nowrap truncate">
                    {item.label}
                  </div>
                  <div
                    className={`text-xs mt-0.5 truncate ${
                      isActive ? 'text-sky-100' : 'text-slate-500'
                    }`}
                  >
                    {item.sub}
                  </div>
                </div>
              </button>
            );
          })}
        </nav>

        {(result.isShortageAlert || result.isCapacityAlert) && (
          <div className="mx-3 mt-5 p-3 rounded-lg bg-red-50 border border-red-200">
            <div className="flex items-center gap-2 text-xs font-semibold text-red-700">
              <AlertTriangle className="w-4 h-4 shrink-0" />
              <span>{t.sidebar.alertTitle}</span>
            </div>
            <p className="mt-1.5 text-xs text-red-700 leading-relaxed">
              {result.isShortageAlert
                ? t.sidebar.shortageAlert(result.totalShortagePerShift, config.shortageThresholdPeople)
                : t.sidebar.capAlert(result.overallUtilizationPercent.toFixed(1))}
            </p>
          </div>
        )}
      </div>

      <div className="px-5 py-4 border-t border-blue-100 bg-[#F7FAFF] space-y-2">
        <div className="text-xs font-semibold text-[#005AAA]">{t.sidebar.currentStandard}</div>
        <div className="grid grid-cols-2 gap-y-1.5 text-xs">
          <span className="text-slate-500">{t.sidebar.targetPlan}</span>
          <span className="text-right font-mono tabular-nums font-medium text-slate-900">
            {config.productionPlan.toLocaleString()} {t.sidebar.units}
          </span>
          <span className="text-slate-500">{t.sidebar.upphTarget}</span>
          <span className="text-right font-mono tabular-nums font-medium text-slate-900">
            {config.upphTarget.toFixed(2)}
          </span>
          <span className="text-slate-500">{t.sidebar.shiftDay}</span>
          <span className="text-right font-mono tabular-nums font-medium text-slate-900">
            {config.shiftHours}h · {result.totalProductionHours}h
          </span>
          <span className="text-slate-500">{t.sidebar.baselineShift}</span>
          <span className="text-right font-mono tabular-nums font-semibold text-[#005AAA]">
            {result.baselineRequiredPerShift.toLocaleString()} {t.sidebar.people}
          </span>
        </div>
      </div>
    </div>
  );

  return (
    <>
      <aside className="hidden lg:block lg:w-[258px] lg:shrink-0 lg:sticky lg:top-0 lg:h-screen">
        {sidebarContent}
      </aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-900/40"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <div className="relative w-72 max-w-full h-full z-10">{sidebarContent}</div>
        </div>
      )}
    </>
  );
};
