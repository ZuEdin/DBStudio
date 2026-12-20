import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ViewType, Table, Query, Report, Form, Chart, Workflow } from '../types/index';
import { PencilRuler, Layout, FileText, Table as TableIcon, Keyboard, X } from 'lucide-react';

interface StatusBarProps {
  currentView: ViewType;
  activeObject: Table | Query | Report | Form | Chart | Workflow | null;
  onSetView: (view: ViewType) => void;
}

export const StatusBar: React.FC<StatusBarProps> = ({ currentView, activeObject, onSetView }) => {
  const { t } = useTranslation();
  const [showShortcutsModal, setShowShortcutsModal] = useState(false);

  const getStatusText = () => {
    if (!activeObject) return t('statusbar.ready', 'Bereit');
    if (currentView.type === 'table_edit')
      return `${t('statusbar.design_table', 'Entwurf: Tabelle')} "${activeObject.name}"`;
    if (currentView.type === 'table_data')
      return `${t('statusbar.datasheet_table', 'Datenblatt: Tabelle')} "${activeObject.name}"`;
    if (currentView.type === 'query_designer')
      return `${t('statusbar.design_query', 'Entwurf: Abfrage')} "${activeObject.name}"`;
    if (currentView.type === 'query_results')
      return `${t('statusbar.datasheet_query', 'Datenblatt: Abfrage')} "${activeObject.name}"`;
    if (currentView.type === 'form_designer')
      return `${t('statusbar.design_form', 'Entwurf: Formular')} "${activeObject.name}"`;
    if (currentView.type === 'form_view')
      return `${t('statusbar.form_view', 'Formularansicht')}: "${activeObject.name}"`;
    if (currentView.type === 'report_view')
      return `${t('statusbar.report_view', 'Berichtsansicht')}: "${activeObject.name}"`;
    if (currentView.type === 'report_designer')
      return `${t('statusbar.design_report', 'Entwurf: Bericht')} "${activeObject.name}"`;
    if (currentView.type === 'chart_view')
      return `${t('sidebar.charts', 'Diagramm')}: "${activeObject.name}"`;
    if (currentView.type === 'workflow_designer')
      return `Workflow: "${activeObject.name}"`;
    return t('statusbar.ready', 'Bereit');
  };

  const handleSwitchView = (mode: 'design' | 'view') => {
    if (!activeObject) return;

    if ('fields' in activeObject && !('nodes' in activeObject) && !('sourceType' in activeObject)) {
      onSetView({ type: mode === 'design' ? 'table_edit' : 'table_data', tableId: activeObject.id });
    } else if ('nodes' in activeObject && 'columns' in activeObject) {
      onSetView({ type: mode === 'design' ? 'query_designer' : 'query_results', queryId: activeObject.id });
    } else if ('layout' in activeObject) {
      onSetView({ type: mode === 'design' ? 'form_designer' : 'form_view', formId: activeObject.id });
    } else if ('summaries' in activeObject) {
      onSetView({ type: mode === 'design' ? 'report_designer' : 'report_view', reportId: activeObject.id });
    }
  };

  const isDesignActive = ['table_edit', 'query_designer', 'form_designer', 'report_designer'].includes(currentView.type);
  const isViewActive = ['table_data', 'query_results', 'form_view', 'report_view'].includes(currentView.type);
  const canSwitch =
    activeObject !== null &&
    currentView.type !== 'relationships' &&
    currentView.type !== 'welcome' &&
    currentView.type !== 'table_create' &&
    !currentView.type.includes('chart') &&
    !currentView.type.includes('workflow');

  const shortcutItems = [
    {
      label: t('shortcuts.command_palette', 'Befehlspalette / Schnellsuche'),
      desc: t('shortcuts.command_palette_desc', 'Objekte, Tabs, Aktionen und Profile'),
      keys: 'Strg + K'
    },
    {
      label: t('shortcuts.save', 'Projekt & Objekt speichern'),
      desc: '',
      keys: 'Strg + S'
    },
    {
      label: t('shortcuts.undo_redo', 'Rückgängig / Wiederholen'),
      desc: t('shortcuts.undo_redo_desc', 'Außerhalb von Eingabefeldern & Code-Editoren'),
      keys: 'Strg + Z / Y'
    },
    {
      label: t('shortcuts.close_tab', 'Aktiven Tab schließen'),
      desc: t('shortcuts.close_tab_desc', 'Wechselt automatisch zum nächsten offenen Tab'),
      keys: 'Alt + W / Strg + W'
    },
    {
      label: t('shortcuts.split_view', 'Split-View umschalten'),
      desc: t('shortcuts.split_view_desc', 'Zwei Ansichten nebeneinander öffnen'),
      keys: 'Strg + \\'
    },
    {
      label: t('shortcuts.switch_tab', 'Direkt zu Tab 1–9 wechseln'),
      desc: '',
      keys: 'Alt + 1..9'
    },
    {
      label: t('shortcuts.find_filter', 'Suchen & Filtern'),
      desc: t('shortcuts.find_filter_desc', 'Filter- und Spaltensuche umschalten'),
      keys: 'Strg + F'
    },
    {
      label: t('shortcuts.duplicate', 'Objekt duplizieren'),
      desc: t('shortcuts.duplicate_desc', 'Dupliziert aktive Tabelle oder Abfrage'),
      keys: 'Alt + D'
    },
    {
      label: t('shortcuts.new_table', 'Schnelle neue Tabelle'),
      desc: t('shortcuts.new_table_desc', 'Erstellt eine neue Tabelle per Dialog'),
      keys: 'Alt + N'
    },
    {
      label: t('shortcuts.delete_object', 'Aktives Objekt löschen'),
      desc: t('shortcuts.delete_object_desc', 'Mit Sicherheitsabfrage'),
      keys: 'Entf / Del'
    }
  ];

  return (
    <footer className="app-statusbar bg-slate-200 dark:bg-slate-800 border-t border-slate-300 dark:border-slate-700 h-6 px-2 flex justify-between items-center text-xs select-none print:hidden no-print transition-colors duration-300">
      <div className="text-slate-600 dark:text-slate-400 font-medium truncate">
        {getStatusText()}
      </div>

      <div className="flex items-center gap-2 shrink-0">
        {canSwitch && (
          <div className="flex gap-1">
            <button
              type="button"
              onClick={() => handleSwitchView('design')}
              title={t('statusbar.design_view', 'Entwurfsansicht')}
              className={`p-0.5 rounded hover:bg-slate-300 dark:hover:bg-slate-700 cursor-pointer ${
                isDesignActive
                  ? 'bg-slate-300 dark:bg-slate-700 text-blue-700 dark:text-blue-400 shadow-inner'
                  : 'text-slate-500 dark:text-slate-400'
              }`}
            >
              <PencilRuler size={14} />
            </button>
            <button
              type="button"
              onClick={() => handleSwitchView('view')}
              title={t('statusbar.data_view', 'Datenblatt-/Formularansicht')}
              className={`p-0.5 rounded hover:bg-slate-300 dark:hover:bg-slate-700 cursor-pointer ${
                isViewActive
                  ? 'bg-slate-300 dark:bg-slate-700 text-blue-700 dark:text-blue-400 shadow-inner'
                  : 'text-slate-500 dark:text-slate-400'
              }`}
            >
              {currentView.type.includes('form') ? (
                <Layout size={14} />
              ) : currentView.type.includes('report') ? (
                <FileText size={14} />
              ) : (
                <TableIcon size={14} />
              )}
            </button>
          </div>
        )}

        <button
          type="button"
          onClick={() => setShowShortcutsModal(true)}
          title={t('shortcuts.open_tooltip', 'Tastatur-Shortcuts einsehen')}
          className="flex items-center gap-1.5 px-2 py-0.5 rounded bg-slate-300/60 hover:bg-slate-300 dark:bg-slate-700/60 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Keyboard size={13} />
          <span>{t('shortcuts.button_label', 'Hotkeys')}</span>
        </button>
      </div>

      {showShortcutsModal && (
        <div
          className="fixed inset-0 z-[110] bg-black/40 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setShowShortcutsModal(false)}
        >
          <div
            className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-2xl w-full max-w-md overflow-hidden animate-in fade-in zoom-in-95 duration-150"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-4 py-3 bg-slate-50 dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-800">
              <div className="flex items-center gap-2 text-sm font-bold text-slate-800 dark:text-slate-100">
                <Keyboard size={18} className="text-indigo-500 shrink-0" />
                <span>{t('shortcuts.modal_title', 'Tastatur-Shortcuts (Hotkeys)')}</span>
              </div>
              <button
                type="button"
                onClick={() => setShowShortcutsModal(false)}
                className="p-1 rounded text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
              >
                <X size={16} />
              </button>
            </div>

            <div className="p-4 space-y-2.5 text-xs">
              <p className="text-slate-500 dark:text-slate-400 mb-3 leading-relaxed">
                {t(
                  'shortcuts.modal_desc',
                  'Nutze diese Tastenkombinationen, um deine Workflows in DB Studio Pro zu beschleunigen:'
                )}
              </p>

              <div className="space-y-1.5 max-h-[340px] overflow-y-auto pr-1">
                {shortcutItems.map((item) => (
                  <div
                    key={item.keys}
                    className="flex items-center justify-between gap-3 p-2 rounded bg-slate-50 dark:bg-slate-800/40 border border-slate-200/70 dark:border-slate-800"
                  >
                    <div className="flex flex-col min-w-0">
                      <span className="font-semibold text-slate-700 dark:text-slate-200 truncate">
                        {item.label}
                      </span>
                      {item.desc && (
                        <span className="text-[10px] text-slate-500 dark:text-slate-400">
                          {item.desc}
                        </span>
                      )}
                    </div>
                    <kbd className="px-2 py-0.5 rounded bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-200 border border-slate-300 dark:border-slate-700 font-mono font-semibold whitespace-nowrap shrink-0 tabular-nums">
                      {item.keys}
                    </kbd>
                  </div>
                ))}
              </div>
            </div>

            <div className="px-4 py-3 bg-slate-50 dark:bg-slate-800/60 border-t border-slate-200 dark:border-slate-800 text-right">
              <button
                type="button"
                onClick={() => setShowShortcutsModal(false)}
                className="px-4 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white font-semibold transition-colors text-xs cursor-pointer"
              >
                {t('shortcuts.close', 'Verstanden')}
              </button>
            </div>
          </div>
        </div>
      )}
    </footer>
  );
};
