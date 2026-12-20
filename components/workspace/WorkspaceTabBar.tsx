import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  X,
  Command,
  Columns,
  Home,
  Table as TableIcon,
  Search,
  Layout,
  FileText,
  BarChart2,
  GitFork,
  LayoutTemplate,
  Share2,
  Cpu,
  Briefcase,
  Layers
} from 'lucide-react';
import { WorkspaceTab, WorkspaceTabKind } from '../../stores/useWorkspaceTabsStore';

interface WorkspaceTabBarProps {
  openTabs: WorkspaceTab[];
  activeTabKey: string | null;
  splitTabKey: string | null;
  isSplitView: boolean;
  onSelectTab: (tab: WorkspaceTab) => void;
  onCloseTab: (key: string) => void;
  onCloseOtherTabs: (key: string) => void;
  onCloseAllTabs: () => void;
  onReorderTabs: (fromIndex: number, toIndex: number) => void;
  onToggleSplitView: () => void;
  onOpenInSplitView: (key: string) => void;
  onGoHome: () => void;
  onOpenCommandPalette: () => void;
}

const getTabIcon = (kind: WorkspaceTabKind) => {
  switch (kind) {
    case 'table':
      return { Icon: TableIcon, color: 'text-orange-600 dark:text-orange-400' };
    case 'query':
      return { Icon: Search, color: 'text-blue-600 dark:text-blue-400' };
    case 'form':
      return { Icon: Layout, color: 'text-indigo-600 dark:text-indigo-400' };
    case 'report':
      return { Icon: FileText, color: 'text-emerald-600 dark:text-emerald-400' };
    case 'chart':
      return { Icon: BarChart2, color: 'text-pink-600 dark:text-pink-400' };
    case 'workflow':
      return { Icon: GitFork, color: 'text-purple-600 dark:text-purple-400' };
    case 'page':
      return { Icon: LayoutTemplate, color: 'text-amber-600 dark:text-amber-400' };
    case 'relationships':
      return { Icon: Share2, color: 'text-sky-600 dark:text-sky-400' };
    case 'generator':
      return { Icon: Cpu, color: 'text-teal-600 dark:text-teal-400' };
    case 'project':
      return { Icon: Briefcase, color: 'text-emerald-600 dark:text-emerald-400' };
    default:
      return { Icon: Layers, color: 'text-slate-500 dark:text-slate-400' };
  }
};

export const WorkspaceTabBar: React.FC<WorkspaceTabBarProps> = ({
  openTabs,
  activeTabKey,
  splitTabKey,
  isSplitView,
  onSelectTab,
  onCloseTab,
  onCloseOtherTabs,
  onCloseAllTabs,
  onReorderTabs,
  onToggleSplitView,
  onOpenInSplitView,
  onGoHome,
  onOpenCommandPalette
}) => {
  const { t } = useTranslation();
  const [dragIndex, setDragIndex] = useState<number | null>(null);
  const [dropTargetIndex, setDropTargetIndex] = useState<number | null>(null);
  const [contextMenu, setContextMenu] = useState<{ key: string; x: number; y: number } | null>(null);

  const handleDragStart = (e: React.DragEvent, index: number) => {
    setDragIndex(index);
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/plain', String(index));
  };

  const handleDragOver = (e: React.DragEvent, index: number) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    if (dropTargetIndex !== index) {
      setDropTargetIndex(index);
    }
  };

  const handleDrop = (e: React.DragEvent, toIndex: number) => {
    e.preventDefault();
    if (dragIndex !== null && dragIndex !== toIndex) {
      onReorderTabs(dragIndex, toIndex);
    }
    setDragIndex(null);
    setDropTargetIndex(null);
  };

  const handleDragEnd = () => {
    setDragIndex(null);
    setDropTargetIndex(null);
  };

  const isDashboardActive = activeTabKey === null;

  return (
    <div className="app-tabbar no-print bg-white dark:bg-slate-900 border-b border-slate-300 dark:border-slate-800 px-2 flex items-center h-9 justify-between gap-2 print:hidden transition-colors duration-200 select-none relative">
      {/* Left: Dashboard + Open Tabs strip */}
      <div className="flex items-center gap-1 overflow-x-auto min-w-0 flex-1 h-full">
        <button
          type="button"
          onClick={onGoHome}
          title={t('workspace.dashboard', 'Dashboard')}
          className={`flex items-center gap-1.5 px-2.5 h-full text-xs font-semibold whitespace-nowrap shrink-0 border-t-2 transition-colors cursor-pointer ${
            isDashboardActive
              ? 'bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-white border-indigo-600 dark:border-indigo-400'
              : 'text-slate-500 dark:text-slate-400 border-transparent hover:bg-slate-100 dark:hover:bg-slate-800/70 hover:text-slate-800 dark:hover:text-slate-200'
          }`}
        >
          <Home size={13} className="shrink-0" />
          <span className="hidden md:inline">{t('workspace.dashboard', 'Dashboard')}</span>
        </button>

        {openTabs.length > 0 && (
          <div className="h-4 w-px bg-slate-200 dark:bg-slate-800 shrink-0" />
        )}

        {openTabs.map((tab, index) => {
          const isActive = tab.key === activeTabKey;
          const isSplit = isSplitView && tab.key === splitTabKey;
          const { Icon, color } = getTabIcon(tab.kind);
          const isDropTarget = dropTargetIndex === index && dragIndex !== null && dragIndex !== index;

          return (
            <div
              key={tab.key}
              draggable
              onDragStart={(e) => handleDragStart(e, index)}
              onDragOver={(e) => handleDragOver(e, index)}
              onDrop={(e) => handleDrop(e, index)}
              onDragEnd={handleDragEnd}
              onClick={() => onSelectTab(tab)}
              onAuxClick={(e) => {
                if (e.button === 1) {
                  e.preventDefault();
                  onCloseTab(tab.key);
                }
              }}
              onContextMenu={(e) => {
                e.preventDefault();
                setContextMenu({ key: tab.key, x: e.clientX, y: e.clientY });
              }}
              title={`${tab.title}${tab.isDirty ? ' *' : ''} (${t('workspace.tab_hint', 'Mittelklick zum Schließen · Ziehen zum Sortieren')})`}
              className={`group flex items-center gap-1.5 px-2.5 h-full text-xs whitespace-nowrap shrink-0 cursor-pointer border-t-2 border-r border-r-slate-200 dark:border-r-slate-800 transition-colors ${
                isActive
                  ? 'bg-sky-50 dark:bg-sky-950/40 text-sky-900 dark:text-sky-200 font-semibold border-t-sky-600 dark:border-t-sky-400'
                  : isSplit
                  ? 'bg-indigo-50/70 dark:bg-indigo-950/30 text-indigo-800 dark:text-indigo-200 font-medium border-t-indigo-500 dark:border-t-indigo-400'
                  : 'text-slate-600 dark:text-slate-400 border-t-transparent hover:bg-slate-100 dark:hover:bg-slate-800/60 hover:text-slate-900 dark:hover:text-slate-200'
              } ${isDropTarget ? 'ring-1 ring-inset ring-indigo-500' : ''}`}
            >
              <Icon size={13} className={`${color} shrink-0`} />
              <span className="max-w-[150px] truncate">
                {tab.title}
                {tab.isDirty && (
                  <span className="ml-0.5 text-amber-600 dark:text-amber-400 font-bold">*</span>
                )}
              </span>

              {isSplit && (
                <span className="text-[10px] font-mono text-indigo-600 dark:text-indigo-400 shrink-0">
                  R
                </span>
              )}

              {!isActive && openTabs.length > 1 && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onOpenInSplitView(tab.key);
                  }}
                  title={t('workspace.open_in_split', 'Rechts in Split-View öffnen')}
                  className="opacity-0 group-hover:opacity-100 p-0.5 rounded text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-300 hover:bg-slate-200/70 dark:hover:bg-slate-700/70 transition-opacity shrink-0"
                >
                  <Columns size={11} />
                </button>
              )}

              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onCloseTab(tab.key);
                }}
                title={t('workspace.close_tab', 'Tab schließen (Alt+W)')}
                className={`p-0.5 rounded transition-colors shrink-0 ${
                  isActive
                    ? 'text-sky-700/70 dark:text-sky-300/70 hover:text-red-600 dark:hover:text-red-400 hover:bg-sky-200/50 dark:hover:bg-sky-900/50'
                    : 'text-slate-400 opacity-60 group-hover:opacity-100 hover:text-red-600 dark:hover:text-red-400 hover:bg-slate-200/70 dark:hover:bg-slate-700/70'
                }`}
              >
                <X size={12} />
              </button>
            </div>
          );
        })}
      </div>

      {/* Right: Split-View Toggle + Command Palette Button */}
      <div className="flex items-center gap-1.5 shrink-0">
        {openTabs.length > 0 && (
          <button
            type="button"
            onClick={onToggleSplitView}
            title={t('workspace.toggle_split_tooltip', 'Split-View umschalten (Strg+\\)')}
            className={`flex items-center gap-1.5 px-2 py-1 rounded text-xs font-medium whitespace-nowrap shrink-0 border transition-colors cursor-pointer ${
              isSplitView
                ? 'bg-indigo-600 text-white border-indigo-600 hover:bg-indigo-700'
                : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-slate-200 dark:hover:bg-slate-700'
            }`}
          >
            <Columns size={13} className="shrink-0" />
            <span className="hidden lg:inline">{t('workspace.split_view', 'Split-View')}</span>
          </button>
        )}

        <button
          type="button"
          onClick={onOpenCommandPalette}
          className="flex items-center gap-1.5 px-2 py-1 rounded text-xs font-medium whitespace-nowrap shrink-0 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors cursor-pointer"
          title={t('workspace.open_command_palette', 'Befehlspalette öffnen (Strg+K)')}
        >
          <Command size={12} className="shrink-0" />
          <span className="hidden sm:inline">{t('workspace.search_shortcut', 'Suche (Strg+K)')}</span>
        </button>
      </div>

      {/* Tab Context Menu */}
      {contextMenu && (
        <>
          <div className="fixed inset-0 z-50" onClick={() => setContextMenu(null)} />
          <div
            className="fixed z-50 w-48 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg shadow-lg py-1 text-xs text-slate-700 dark:text-slate-200"
            style={{ top: Math.min(contextMenu.y, window.innerHeight - 160), left: Math.min(contextMenu.x, window.innerWidth - 200) }}
          >
            {contextMenu.key !== activeTabKey && (
              <button
                type="button"
                onClick={() => {
                  onOpenInSplitView(contextMenu.key);
                  setContextMenu(null);
                }}
                className="w-full text-left px-3 py-1.5 hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center gap-2"
              >
                <Columns size={13} className="text-indigo-500 shrink-0" />
                <span>{t('workspace.open_in_split', 'In Split-View öffnen')}</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                onCloseTab(contextMenu.key);
                setContextMenu(null);
              }}
              className="w-full text-left px-3 py-1.5 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              {t('workspace.close_tab', 'Tab schließen')}
            </button>
            {openTabs.length > 1 && (
              <button
                type="button"
                onClick={() => {
                  onCloseOtherTabs(contextMenu.key);
                  setContextMenu(null);
                }}
                className="w-full text-left px-3 py-1.5 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                {t('workspace.close_other_tabs', 'Andere Tabs schließen')}
              </button>
            )}
            <div className="my-1 border-t border-slate-200 dark:border-slate-800" />
            <button
              type="button"
              onClick={() => {
                onCloseAllTabs();
                onGoHome();
                setContextMenu(null);
              }}
              className="w-full text-left px-3 py-1.5 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40"
            >
              {t('workspace.close_all_tabs', 'Alle Tabs schließen')}
            </button>
          </div>
        </>
      )}
    </div>
  );
};
