import React from 'react';
import { Download, Menu, Save } from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext';
import { ActiveTab } from './Sidebar';

interface TopBarProps {
  activeTab: ActiveTab;
  onOpenMobileMenu: () => void;
  onSaveToday: () => void;
  onExportExcel: () => void;
  isSaving: boolean;
  autoSaveMode: boolean;
  hasUnsavedChanges: boolean;
  lastSavedAt: string | null;
  saveStatusMessage: string | null;
}

export const TopBar: React.FC<TopBarProps> = ({
  activeTab,
  onOpenMobileMenu,
  onSaveToday,
  onExportExcel,
  isSaving,
  autoSaveMode,
  hasUnsavedChanges,
  lastSavedAt,
  saveStatusMessage,
}) => {
  const { t } = useLanguage();
  const title = t.topBar.titles[activeTab];

  return (
    <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-sm border-b border-blue-100 px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4 sm:gap-8">
      <div className="flex items-center gap-3 min-w-0">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          className="lg:hidden p-2 -ml-2 rounded-lg text-[#005AAA] hover:bg-blue-50"
          aria-label="Open navigation menu"
        >
          <Menu className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-2 text-sm min-w-0">
          <span className="hidden sm:inline font-semibold text-[#005AAA] whitespace-nowrap shrink-0">
            {t.topBar.section}
          </span>
          <span className="hidden sm:inline text-blue-200" aria-hidden="true">
            /
          </span>
          <h1 className="font-display text-base sm:text-lg font-semibold text-slate-900 truncate">
            {title}
          </h1>
        </div>
      </div>

      <div className="flex items-center gap-3 shrink-0">
        <span className="hidden xl:inline text-xs whitespace-nowrap">
          {saveStatusMessage ? (
            <span className="font-medium text-emerald-700">{saveStatusMessage}</span>
          ) : isSaving ? (
            <span className="text-[#005AAA] font-medium">{t.topBar.saving}</span>
          ) : autoSaveMode ? (
            <span className="text-slate-500">
              {t.topBar.autoSaveOn}
              {lastSavedAt ? ` · ${t.topBar.lastSaved} ${lastSavedAt}` : ''}
            </span>
          ) : hasUnsavedChanges ? (
            <span className="text-amber-700 font-medium">{t.topBar.manualUnsaved}</span>
          ) : (
            <span className="text-slate-500">{t.topBar.manualSaved}</span>
          )}
        </span>
        <button
          type="button"
          onClick={onSaveToday}
          disabled={isSaving}
          className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs sm:text-sm font-medium border transition-colors whitespace-nowrap shrink-0 disabled:opacity-50 ${
            !autoSaveMode && hasUnsavedChanges
              ? 'border-amber-300 bg-amber-50 text-amber-900 hover:bg-amber-100'
              : 'border-blue-200 bg-white text-[#004586] hover:bg-blue-50'
          }`}
        >
          <Save className="w-4 h-4 text-[#005AAA]" />
          <span>
            {isSaving
              ? t.topBar.saving
              : !autoSaveMode && hasUnsavedChanges
                ? t.topBar.saveNow
                : t.topBar.saveToday}
          </span>
        </button>
        <button
          type="button"
          onClick={onExportExcel}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs sm:text-sm font-medium bg-[#005AAA] text-white hover:bg-[#004586] transition-colors whitespace-nowrap shrink-0"
        >
          <Download className="w-4 h-4" />
          <span>{t.topBar.exportExcel}</span>
        </button>
      </div>
    </header>
  );
};
