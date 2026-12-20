import React from 'react';
import { useTranslation } from 'react-i18next';
import { Columns, X, ArrowLeftRight } from 'lucide-react';
import { WorkspaceTab } from '../../stores/useWorkspaceTabsStore';
import { ErrorBoundary } from '../common/ErrorBoundary';

interface SplitViewPaneProps {
  splitTab: WorkspaceTab | null;
  availableTabs: WorkspaceTab[];
  onSelectSplitTab: (key: string) => void;
  onSwapPanes: () => void;
  onCloseSplit: () => void;
  children: React.ReactNode;
}

export const SplitViewPane: React.FC<SplitViewPaneProps> = ({
  splitTab,
  availableTabs,
  onSelectSplitTab,
  onSwapPanes,
  onCloseSplit,
  children
}) => {
  const { t } = useTranslation();

  return (
    <div className="flex flex-col flex-1 min-h-0 min-w-0 bg-slate-100 dark:bg-slate-950 overflow-hidden">
      {/* Compact Split Pane Header */}
      <div className="h-8 px-2.5 bg-slate-50 dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-2 shrink-0 select-none">
        <div className="flex items-center gap-2 min-w-0 flex-1">
          <Columns size={13} className="text-indigo-500 shrink-0" />
          <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 whitespace-nowrap shrink-0">
            {t('workspace.split_pane_label', 'Split-Ansicht')}:
          </span>
          {availableTabs.length > 0 ? (
            <select
              value={splitTab?.key || ''}
              onChange={(e) => onSelectSplitTab(e.target.value)}
              className="text-xs font-medium bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200 border border-slate-200 dark:border-slate-700 rounded px-2 py-0.5 outline-none focus:border-indigo-500 max-w-[240px] truncate cursor-pointer"
            >
              {!splitTab && (
                <option value="">{t('workspace.select_split_tab', 'Tab auswählen...')}</option>
              )}
              {availableTabs.map((tab) => (
                <option key={tab.key} value={tab.key}>
                  {tab.title}
                </option>
              ))}
            </select>
          ) : (
            <span className="text-xs text-slate-400 dark:text-slate-500 truncate">
              {t('workspace.no_other_tabs', 'Kein weiterer Tab geöffnet')}
            </span>
          )}
        </div>

        <div className="flex items-center gap-1 shrink-0">
          {splitTab && (
            <button
              type="button"
              onClick={onSwapPanes}
              title={t('workspace.swap_panes', 'Ansichten tauschen')}
              className="p-1 rounded text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-200 dark:hover:bg-slate-800 transition-colors cursor-pointer"
            >
              <ArrowLeftRight size={13} />
            </button>
          )}
          <button
            type="button"
            onClick={onCloseSplit}
            title={t('workspace.close_split', 'Split-View schließen (Strg+\\)')}
            className="p-1 rounded text-slate-500 dark:text-slate-400 hover:text-red-600 dark:hover:text-red-400 hover:bg-slate-200 dark:hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <X size={13} />
          </button>
        </div>
      </div>

      {/* Split Pane Body */}
      <div className="flex-1 relative overflow-hidden flex flex-col min-h-0">
        {splitTab ? (
          <ErrorBoundary
            scope={`Split: ${splitTab.title}`}
            variant="view"
            resetKey={splitTab.key}
            onReset={onCloseSplit}
          >
            {children}
          </ErrorBoundary>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center p-6 text-center text-slate-500 dark:text-slate-400">
            <Columns size={28} className="text-slate-400 dark:text-slate-600 mb-3" />
            <p className="text-sm font-semibold text-slate-700 dark:text-slate-300">
              {t('workspace.split_empty_title', 'Zweiter Bereich bereit')}
            </p>
            <p className="text-xs mt-1 max-w-xs leading-relaxed">
              {t(
                'workspace.split_empty_desc',
                'Öffne eine weitere Tabelle, Abfrage oder ein Formular in der Seitenleiste und wähle es oben für die Split-Ansicht aus.'
              )}
            </p>
          </div>
        )}
      </div>
    </div>
  );
};
