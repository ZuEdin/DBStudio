import React, { useState, useEffect, useMemo, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import {
  Search,
  Table as TableIcon,
  FileText,
  Layout,
  BarChart2,
  GitFork,
  LayoutTemplate,
  Share2,
  Cpu,
  Columns,
  Sliders,
  Sparkles,
  FileSpreadsheet,
  GitCompare,
  Save,
  Moon,
  History,
  CalendarClock,
  FolderOpen,
  Plus,
  RefreshCw,
  Shield
} from 'lucide-react';
import {
  Table as TableType,
  Query,
  Report,
  Form,
  Chart,
  Workflow,
  CustomPage,
  ViewType
} from '../types/index';
import {
  WorkspaceTab,
  WorkspaceProfile,
  useWorkspaceTabsStore
} from '../stores/useWorkspaceTabsStore';
import { useUIStore } from '../stores/useUIStore';

type CategoryFilter = 'all' | 'objects' | 'tabs' | 'commands' | 'profiles';

interface PaletteItem {
  id: string;
  name: string;
  subtitle: string;
  category: Exclude<CategoryFilter, 'all'>;
  keywords: string;
  icon: React.ComponentType<{ size?: number; className?: string }>;
  iconColor: string;
  run: () => void;
}

interface CommandPaletteProps {
  isOpen: boolean;
  onClose: () => void;
  tables: TableType[];
  queries: Query[];
  reports: Report[];
  forms: Form[];
  charts?: Chart[];
  pages?: CustomPage[];
  workflows?: Workflow[];
  openTabs?: WorkspaceTab[];
  onNavigateView: (view: ViewType) => void;
  onAction?: (action: string, payload?: any) => void;
  onCreateTable?: (name: string) => void;
}

export const CommandPalette: React.FC<CommandPaletteProps> = ({
  isOpen,
  onClose,
  tables,
  queries,
  reports,
  forms,
  charts = [],
  pages = [],
  workflows = [],
  openTabs = [],
  onNavigateView,
  onAction,
  onCreateTable
}) => {
  const { t } = useTranslation();
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState<CategoryFilter>('all');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  const workspaceProfile = useWorkspaceTabsStore((s) => s.workspaceProfile);
  const setWorkspaceProfile = useWorkspaceTabsStore((s) => s.setWorkspaceProfile);
  const toggleSplitView = useWorkspaceTabsStore((s) => s.toggleSplitView);

  useEffect(() => {
    if (isOpen) {
      setSearch('');
      setCategory('all');
      setSelectedIndex(0);
      setTimeout(() => inputRef.current?.focus(), 0);
    }
  }, [isOpen]);

  const allItems = useMemo<PaletteItem[]>(() => {
    const ui = useUIStore.getState();
    const items: PaletteItem[] = [];

    // 1. Open Tabs
    openTabs.forEach((tab) => {
      items.push({
        id: `tab:${tab.key}`,
        name: tab.title,
        subtitle: `${t('command_palette.open_tab', 'Geöffneter Tab')}${tab.isDirty ? ' · *' : ''}`,
        category: 'tabs',
        keywords: `tab ${tab.title} ${tab.kind}`,
        icon: FolderOpen,
        iconColor: 'text-sky-600 dark:text-sky-400',
        run: () => onNavigateView(tab.view)
      });
    });

    // 2. Database & App Objects
    tables.forEach((tbl) => {
      items.push({
        id: `table:${tbl.id}`,
        name: tbl.name,
        subtitle: `${t('sidebar.tables', 'Tabelle')} · ${tbl.fields?.length || 0} ${t('command_palette.fields', 'Felder')}`,
        category: 'objects',
        keywords: `table tabelle datenblatt ${tbl.name}`,
        icon: TableIcon,
        iconColor: 'text-orange-600 dark:text-orange-400',
        run: () => onNavigateView({ type: 'table_data', tableId: tbl.id })
      });
    });

    queries.forEach((q) => {
      items.push({
        id: `query:${q.id}`,
        name: q.name,
        subtitle: t('sidebar.queries', 'Abfrage'),
        category: 'objects',
        keywords: `query abfrage sql ${q.name}`,
        icon: Search,
        iconColor: 'text-blue-600 dark:text-blue-400',
        run: () => onNavigateView({ type: 'query_results', queryId: q.id })
      });
    });

    forms.forEach((f) => {
      items.push({
        id: `form:${f.id}`,
        name: f.name,
        subtitle: t('sidebar.forms', 'Formular'),
        category: 'objects',
        keywords: `form formular ${f.name}`,
        icon: Layout,
        iconColor: 'text-indigo-600 dark:text-indigo-400',
        run: () => onNavigateView({ type: 'form_view', formId: f.id })
      });
    });

    reports.forEach((r) => {
      items.push({
        id: `report:${r.id}`,
        name: r.name,
        subtitle: t('sidebar.reports', 'Bericht'),
        category: 'objects',
        keywords: `report bericht pdf ${r.name}`,
        icon: FileText,
        iconColor: 'text-emerald-600 dark:text-emerald-400',
        run: () => onNavigateView({ type: 'report_view', reportId: r.id })
      });
    });

    charts.forEach((c) => {
      items.push({
        id: `chart:${c.id}`,
        name: c.name,
        subtitle: t('sidebar.charts', 'Diagramm'),
        category: 'objects',
        keywords: `chart diagramm ${c.name}`,
        icon: BarChart2,
        iconColor: 'text-pink-600 dark:text-pink-400',
        run: () => onNavigateView({ type: 'chart_view', chartId: c.id })
      });
    });

    pages.forEach((p) => {
      items.push({
        id: `page:${p.id}`,
        name: p.name,
        subtitle: 'Page · SDUI',
        category: 'objects',
        keywords: `page sdui webseite ${p.name}`,
        icon: LayoutTemplate,
        iconColor: 'text-amber-600 dark:text-amber-400',
        run: () => onNavigateView({ type: 'page_designer', pageId: p.id })
      });
    });

    workflows.forEach((w) => {
      items.push({
        id: `workflow:${w.id}`,
        name: w.name,
        subtitle: 'Workflow',
        category: 'objects',
        keywords: `workflow logik automation ${w.name}`,
        icon: GitFork,
        iconColor: 'text-purple-600 dark:text-purple-400',
        run: () => onNavigateView({ type: 'workflow_designer', workflowId: w.id })
      });
    });

    // 3. Ribbon Commands, Modals & Code Generators
    const commands: PaletteItem[] = [
      {
        id: 'cmd:save',
        name: t('ribbon.actions.save', 'Projekt speichern'),
        subtitle: 'Strg + S',
        category: 'commands',
        keywords: 'save speichern projekt backup',
        icon: Save,
        iconColor: 'text-emerald-600 dark:text-emerald-400',
        run: () => onAction?.('save')
      },
      {
        id: 'cmd:create_table',
        name: t('command_palette.cmd_new_table', 'Neue Tabelle entwerfen'),
        subtitle: t('command_palette.cat_commands', 'Befehl'),
        category: 'commands',
        keywords: 'create table neue tabelle erstellen',
        icon: Plus,
        iconColor: 'text-orange-600 dark:text-orange-400',
        run: () => (onAction ? onAction('create_table') : onNavigateView({ type: 'table_create' }))
      },
      {
        id: 'cmd:create_query',
        name: t('ribbon.actions.query_design', 'Neuer Abfrageentwurf'),
        subtitle: t('command_palette.cat_commands', 'Befehl'),
        category: 'commands',
        keywords: 'create query abfrage sql designer',
        icon: Search,
        iconColor: 'text-blue-600 dark:text-blue-400',
        run: () => (onAction ? onAction('create_query') : onNavigateView({ type: 'query_designer' }))
      },
      {
        id: 'cmd:relationships',
        name: t('ribbon.actions.relationships', 'Beziehungen (ER-Diagramm)'),
        subtitle: t('command_palette.cat_commands', 'Befehl'),
        category: 'commands',
        keywords: 'relationships er diagramm beziehungen schema',
        icon: Share2,
        iconColor: 'text-sky-600 dark:text-sky-400',
        run: () => onNavigateView({ type: 'relationships' })
      },
      {
        id: 'cmd:backend_generator',
        name: t('workspace.views.backend_generator', 'App & Code Generator'),
        subtitle: 'React · Node.js · .NET · Docker',
        category: 'commands',
        keywords: 'generator code export zip backend frontend deploy',
        icon: Cpu,
        iconColor: 'text-teal-600 dark:text-teal-400',
        run: () => onNavigateView({ type: 'backend_generator' })
      },
      {
        id: 'cmd:toggle_split',
        name: t('workspace.toggle_split_tooltip', 'Split-View umschalten'),
        subtitle: 'Strg + \\',
        category: 'commands',
        keywords: 'split view teilen fenster nebeneinander',
        icon: Columns,
        iconColor: 'text-indigo-600 dark:text-indigo-400',
        run: () => toggleSplitView()
      },
      {
        id: 'cmd:dach_hub',
        name: t('sidebar.dach_hub', 'DACH Vorlagen Hub'),
        subtitle: 'GAEB · DATANORM · ZUGFeRD',
        category: 'commands',
        keywords: 'dach vorlagen templates gaeb datanorm zugferd bau',
        icon: Sparkles,
        iconColor: 'text-amber-600 dark:text-amber-400',
        run: () => ui.setShowDachTemplateHubModal(true)
      },
      {
        id: 'cmd:multi_import',
        name: t('sidebar.multi_import', 'Multi-Format Import (CSV/Excel/JSON)'),
        subtitle: t('command_palette.cat_commands', 'Befehl'),
        category: 'commands',
        keywords: 'import csv excel json daten',
        icon: FileSpreadsheet,
        iconColor: 'text-blue-600 dark:text-blue-400',
        run: () => ui.setShowMultiFormatImportModal(true)
      },
      {
        id: 'cmd:schema_diff',
        name: t('sidebar.schema_diff', 'Schema-Diff & Migrationen'),
        subtitle: t('command_palette.cat_commands', 'Befehl'),
        category: 'commands',
        keywords: 'schema diff migration sql vergleich',
        icon: GitCompare,
        iconColor: 'text-purple-600 dark:text-purple-400',
        run: () => ui.setShowSchemaDiffModal(true)
      },
      {
        id: 'cmd:live_sync',
        name: t('workspace.views.live_sync', 'Live Datenbank-Sync'),
        subtitle: 'PostgreSQL · MySQL · SQLite',
        category: 'commands',
        keywords: 'live sync database introspection',
        icon: RefreshCw,
        iconColor: 'text-cyan-600 dark:text-cyan-400',
        run: () => onNavigateView({ type: 'live_sync' })
      },
      {
        id: 'cmd:audit_trail',
        name: t('workspace.views.audit_trail', 'Audit Trail (Änderungshistorie)'),
        subtitle: t('ribbon.security', 'Sicherheit & RBAC'),
        category: 'commands',
        keywords: 'audit trail sicherheit rbac historie log',
        icon: History,
        iconColor: 'text-amber-600 dark:text-amber-400',
        run: () => onNavigateView({ type: 'audit_trail' })
      },
      {
        id: 'cmd:scheduler',
        name: t('workspace.views.scheduler', 'Zeitplaner (Jobs)'),
        subtitle: 'Cron · Automatisierung',
        category: 'commands',
        keywords: 'scheduler zeitplaner jobs cron',
        icon: CalendarClock,
        iconColor: 'text-teal-600 dark:text-teal-400',
        run: () => onNavigateView({ type: 'scheduler' })
      },
      {
        id: 'cmd:security_tab',
        name: t('ribbon.security', 'Sicherheit & RBAC'),
        subtitle: t('command_palette.cat_commands', 'Befehl'),
        category: 'commands',
        keywords: 'security sicherheit rbac rollen rechte',
        icon: Shield,
        iconColor: 'text-emerald-600 dark:text-emerald-400',
        run: () => {
          ui.setActiveTab('security');
          ui.setIsRibbonOpen(true);
        }
      },
      {
        id: 'cmd:dark_mode',
        name: t('command_palette.cmd_dark_mode', 'Erscheinungsbild umschalten (Hell / Dunkel)'),
        subtitle: t('command_palette.cat_commands', 'Befehl'),
        category: 'commands',
        keywords: 'dark light mode theme dunkel hell',
        icon: Moon,
        iconColor: 'text-slate-600 dark:text-slate-300',
        run: () => ui.toggleDarkMode()
      }
    ];
    items.push(...commands);

    // 4. Workspace Focus Profiles
    const profileDefs: { id: WorkspaceProfile; titleKey: string; fallback: string; descKey: string; descFallback: string }[] = [
      {
        id: 'standard',
        titleKey: 'profiles.standard',
        fallback: 'Profil: Standard (Access-Ersatz)',
        descKey: 'profiles.standard_desc',
        descFallback: 'Tabellen, Abfragen, Formulare, Berichte & Import'
      },
      {
        id: 'construction',
        titleKey: 'profiles.construction',
        fallback: 'Profil: Bau & Handwerk (GAEB/DATANORM)',
        descKey: 'profiles.construction_desc',
        descFallback: 'Fokus auf Kalkulation, Projekte, Import & RBAC'
      },
      {
        id: 'fullstack',
        titleKey: 'profiles.fullstack',
        fallback: 'Profil: Agentur & Full-Stack (CMS/Code-Gen)',
        descKey: 'profiles.fullstack_desc',
        descFallback: 'Inkl. Pages/SDUI, API-Routing & App-Generator'
      },
      {
        id: 'all',
        titleKey: 'profiles.all',
        fallback: 'Profil: Alle Tools',
        descKey: 'profiles.all_desc',
        descFallback: 'Alle Registerkarten und Werkzeuge sichtbar'
      }
    ];

    profileDefs.forEach((p) => {
      items.push({
        id: `profile:${p.id}`,
        name: t(p.titleKey, p.fallback),
        subtitle: `${t(p.descKey, p.descFallback)}${workspaceProfile === p.id ? ` · ${t('profiles.active', 'Aktiv')}` : ''}`,
        category: 'profiles',
        keywords: `profil profile fokus workspace ${p.id} ${p.fallback}`,
        icon: Sliders,
        iconColor: workspaceProfile === p.id ? 'text-indigo-600 dark:text-indigo-400' : 'text-slate-500 dark:text-slate-400',
        run: () => {
          setWorkspaceProfile(p.id);
          ui.addToast(`${t('profiles.switched', 'Arbeitsprofil gewechselt')}: ${t(p.titleKey, p.fallback)}`, 'info');
        }
      });
    });

    return items;
  }, [tables, queries, forms, reports, charts, pages, workflows, openTabs, onNavigateView, onAction, toggleSplitView, setWorkspaceProfile, workspaceProfile, t]);

  const filteredItems = useMemo(() => {
    const trimmed = search.trim();
    if (trimmed.toLowerCase().startsWith('> create table ') && onCreateTable) {
      const newName = trimmed.substring(15).trim();
      if (newName) {
        return [
          {
            id: 'cmd:cli_create_table',
            name: `${t('command_palette.create_table_prefix', 'Neue Tabelle erstellen')}: "${newName}"`,
            subtitle: 'CLI · Enter',
            category: 'commands' as const,
            keywords: newName,
            icon: TableIcon,
            iconColor: 'text-orange-600 dark:text-orange-400',
            run: () => onCreateTable(newName)
          }
        ];
      }
    }

    const q = trimmed.toLowerCase();
    return allItems.filter((item) => {
      if (category !== 'all' && item.category !== category) return false;
      if (!q) return true;
      return (
        item.name.toLowerCase().includes(q) ||
        item.subtitle.toLowerCase().includes(q) ||
        item.keywords.toLowerCase().includes(q)
      );
    });
  }, [allItems, search, category, onCreateTable, t]);

  useEffect(() => {
    setSelectedIndex(0);
  }, [search, category]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        setSelectedIndex((prev) => Math.min(prev + 1, Math.max(filteredItems.length - 1, 0)));
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setSelectedIndex((prev) => Math.max(prev - 1, 0));
      } else if (e.key === 'Enter') {
        e.preventDefault();
        const item = filteredItems[selectedIndex];
        if (item) {
          item.run();
          onClose();
        }
      } else if (e.key === 'Escape') {
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, filteredItems, selectedIndex, onClose]);

  if (!isOpen) return null;

  const filterButtons: { id: CategoryFilter; label: string }[] = [
    { id: 'all', label: t('command_palette.cat_all', 'Alle') },
    { id: 'objects', label: t('command_palette.cat_objects', 'Objekte') },
    { id: 'tabs', label: t('command_palette.cat_tabs', 'Tabs') },
    { id: 'commands', label: t('command_palette.cat_commands', 'Befehle') },
    { id: 'profiles', label: t('command_palette.cat_profiles', 'Profile') }
  ];

  return (
    <div
      className="fixed inset-0 z-[100] bg-black/40 backdrop-blur-xs flex items-start justify-center pt-[12vh] p-4"
      onClick={onClose}
    >
      <div
        className="bg-white dark:bg-slate-900 w-full max-w-2xl rounded-xl shadow-2xl overflow-hidden border border-slate-200 dark:border-slate-700 animate-in fade-in zoom-in-95 duration-100"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Search Input */}
        <div className="flex items-center px-4 border-b border-slate-200 dark:border-slate-800 gap-3">
          <Search className="text-slate-400 dark:text-slate-500 shrink-0" size={18} />
          <input
            ref={inputRef}
            className="w-full py-3.5 bg-transparent outline-none text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500"
            placeholder={t(
              'command_palette.placeholder',
              'Suche nach Tabellen, Abfragen, Pages, Befehlen oder "> create table Name"...'
            )}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <kbd className="text-[10px] font-mono font-semibold text-slate-500 dark:text-slate-400 border border-slate-200 dark:border-slate-700 px-1.5 py-0.5 rounded shrink-0">
            ESC
          </kbd>
        </div>

        {/* Category Filter Tabs */}
        <div className="flex items-center gap-1 px-3 py-2 bg-slate-50 dark:bg-slate-950/60 border-b border-slate-200 dark:border-slate-800 overflow-x-auto">
          {filterButtons.map((btn) => (
            <button
              key={btn.id}
              type="button"
              onClick={() => setCategory(btn.id)}
              className={`px-2.5 py-1 rounded text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                category === btn.id
                  ? 'bg-indigo-600 text-white'
                  : 'text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-800'
              }`}
            >
              {btn.label}
            </button>
          ))}
        </div>

        {/* Results */}
        <div className="max-h-[360px] overflow-y-auto py-1.5 px-1.5">
          {filteredItems.length === 0 ? (
            <div className="p-6 text-center text-slate-500 dark:text-slate-400 text-xs">
              {t('command_palette.no_results', 'Keine passenden Objekte oder Befehle gefunden.')}
            </div>
          ) : (
            filteredItems.map((item, index) => {
              const isSelected = index === selectedIndex;
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  type="button"
                  className={`w-full text-left px-3 py-2 rounded-lg flex items-center gap-3 cursor-pointer transition-colors ${
                    isSelected
                      ? 'bg-indigo-50 dark:bg-indigo-950/60 text-indigo-950 dark:text-indigo-100 ring-1 ring-inset ring-indigo-200 dark:ring-indigo-800'
                      : 'text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800/70'
                  }`}
                  onClick={() => {
                    item.run();
                    onClose();
                  }}
                  onMouseEnter={() => setSelectedIndex(index)}
                >
                  <Icon size={16} className={`${item.iconColor} shrink-0`} />
                  <div className="flex-1 min-w-0">
                    <div className="text-xs font-semibold truncate">{item.name}</div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                      {item.subtitle}
                    </div>
                  </div>
                  {isSelected && (
                    <span className="text-[11px] font-medium text-indigo-600 dark:text-indigo-300 whitespace-nowrap shrink-0">
                      {t('command_palette.enter_to_open', 'Enter')}
                    </span>
                  )}
                </button>
              );
            })
          )}
        </div>

        {/* Footer */}
        <div className="bg-slate-50 dark:bg-slate-950/80 px-4 py-2 text-[11px] text-slate-500 dark:text-slate-400 flex items-center justify-between border-t border-slate-200 dark:border-slate-800">
          <div className="flex items-center gap-3">
            <span>
              <strong className="font-mono">↑↓</strong> {t('command_palette.hint_nav', 'Navigieren')}
            </span>
            <span>·</span>
            <span>
              <strong className="font-mono">Enter</strong> {t('command_palette.hint_run', 'Ausführen')}
            </span>
          </div>
          <span className="font-medium tabular-nums">
            {filteredItems.length} {t('command_palette.results_count', 'Einträge')}
          </span>
        </div>
      </div>
    </div>
  );
};