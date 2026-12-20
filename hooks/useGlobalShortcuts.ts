import { useEffect } from 'react';
import { Table, Query, Form, Report, Chart, Workflow, ViewType } from '../types/index';
import { useProjectStore } from '../stores/useProjectStore';
import { useUIStore } from '../stores/useUIStore';
import { useWorkspaceTabsStore } from '../stores/useWorkspaceTabsStore';

interface UseGlobalShortcutsParams {
  activeObject: any;
  handleSave: () => Promise<any>;
  handleSetView: (view: ViewType) => void;
}

const isEditableElement = (target: EventTarget | null): boolean => {
  if (!(target instanceof HTMLElement)) return false;
  const tag = target.tagName;
  if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return true;
  if (target.isContentEditable) return true;
  // Guard Monaco Editor / CodeMirror instances so native editor undo/redo/find work uninterrupted
  if (target.closest('.monaco-editor, .cm-editor, [role="textbox"]')) return true;
  return false;
};

const detectObjectType = (
  activeObject: any
): 'table' | 'query' | 'form' | 'report' | 'chart' | 'workflow' | null => {
  if (!activeObject) return null;
  if ('fields' in activeObject && !('nodes' in activeObject) && !('sourceType' in activeObject)) {
    return 'table';
  }
  if ('nodes' in activeObject && 'columns' in activeObject) return 'query';
  if ('layout' in activeObject) return 'form';
  if ('summaries' in activeObject) return 'report';
  if ('config' in activeObject) return 'chart';
  if ('nodes' in activeObject) return 'workflow';
  return null;
};

export function useGlobalShortcuts({
  activeObject,
  handleSave,
  handleSetView
}: UseGlobalShortcutsParams) {
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const mod = e.ctrlKey || e.metaKey;
      const key = e.key.toLowerCase();
      const editable = isEditableElement(e.target);

      // 1. Save (Ctrl/Cmd + S) — always available
      if (mod && key === 's') {
        e.preventDefault();
        void handleSave();
        return;
      }

      // 2. Command Palette (Ctrl/Cmd + K) — always available
      if (mod && key === 'k') {
        e.preventDefault();
        window.dispatchEvent(new CustomEvent('toggle-command-palette'));
        return;
      }

      // 3. Toggle Split-View (Ctrl/Cmd + \)
      if (mod && e.key === '\\') {
        e.preventDefault();
        useWorkspaceTabsStore.getState().toggleSplitView();
        return;
      }

      // 4. Close active workspace tab (Alt + W, or Ctrl/Cmd + W when outside editable input)
      if ((e.altKey && key === 'w') || (mod && !e.shiftKey && key === 'w' && !editable)) {
        const tabsStore = useWorkspaceTabsStore.getState();
        if (tabsStore.activeTabKey) {
          e.preventDefault();
          const nextView = tabsStore.closeTab(tabsStore.activeTabKey);
          if (nextView) {
            handleSetView(nextView);
          }
          return;
        }
      }

      // 5. Switch directly to open tab 1..9 (Alt + 1..9)
      if (e.altKey && !mod && e.key >= '1' && e.key <= '9') {
        const idx = parseInt(e.key, 10) - 1;
        const tab = useWorkspaceTabsStore.getState().openTabs[idx];
        if (tab) {
          e.preventDefault();
          handleSetView(tab.view);
          return;
        }
      }

      // Do not hijack text editing, SQL editors, or inputs below this point
      if (editable) return;

      const store = useProjectStore.getState();
      const ui = useUIStore.getState();

      // 6. Undo (Ctrl/Cmd + Z)
      if (mod && !e.shiftKey && key === 'z') {
        if (store.history.past.length > 0) {
          e.preventDefault();
          store.undo();
          ui.addToast('Rückgängig ausgeführt (Strg+Z)', 'info');
        }
        return;
      }

      // 7. Redo (Ctrl/Cmd + Y or Ctrl/Cmd + Shift + Z)
      if ((mod && key === 'y') || (mod && e.shiftKey && key === 'z')) {
        if (store.history.future.length > 0) {
          e.preventDefault();
          store.redo();
          ui.addToast('Wiederhergestellt (Strg+Y)', 'info');
        }
        return;
      }

      // 8. Duplicate active object (Alt + D or Ctrl + Shift + D)
      if (activeObject && ((e.altKey && key === 'd') || (mod && e.shiftKey && key === 'd'))) {
        e.preventDefault();
        const type = detectObjectType(activeObject);
        if (!type) return;

        const newId = crypto.randomUUID();
        const name = `${activeObject.name}_Kopie`;
        if (type === 'table') {
          store.setTables([...store.tables, { ...(activeObject as Table), id: newId, name }]);
        } else if (type === 'query') {
          store.setQueries([...store.queries, { ...(activeObject as Query), id: newId, name }]);
        } else if (type === 'form') {
          store.setForms([...store.forms, { ...(activeObject as Form), id: newId, name }]);
        } else if (type === 'report') {
          store.setReports([...store.reports, { ...(activeObject as Report), id: newId, name }]);
        } else if (type === 'chart') {
          store.setCharts([...(store.charts || []), { ...(activeObject as Chart), id: newId, name }]);
        } else if (type === 'workflow') {
          store.setWorkflows([...store.workflows, { ...(activeObject as Workflow), id: newId, name }]);
        }
        ui.addToast(`Objekt "${activeObject.name}" wurde dupliziert als "${name}".`, 'success');
        return;
      }

      // 9. Delete active object with confirmation (Delete or Alt + Backspace)
      if (activeObject && (e.key === 'Delete' || (e.altKey && e.key === 'Backspace'))) {
        e.preventDefault();
        const type = detectObjectType(activeObject);
        if (!type) return;

        const isUsedInRelationship =
          type === 'table' &&
          store.relationships.some(
            (rel) => rel.fromTableId === activeObject.id || rel.toTableId === activeObject.id
          );
        const message = isUsedInRelationship
          ? `Die Tabelle "${activeObject.name}" wird in einer oder mehreren Beziehungen verwendet. Wenn Sie sie löschen, werden diese Beziehungen gelöscht. Fortfahren?`
          : `Möchten Sie das aktive Objekt "${activeObject.name}" wirklich löschen?`;

        ui.setConfirmationModal({
          title: `${type === 'table' ? 'Tabelle' : 'Objekt'} löschen`,
          message,
          onConfirm: () => {
            const latestStore = useProjectStore.getState();
            const id = activeObject.id;
            if (type === 'table') {
              latestStore.setTables(latestStore.tables.filter((t) => t.id !== id));
              latestStore.setRelationships(
                latestStore.relationships.filter((rel) => rel.fromTableId !== id && rel.toTableId !== id)
              );
            }
            if (type === 'query') latestStore.setQueries(latestStore.queries.filter((q) => q.id !== id));
            if (type === 'form') latestStore.setForms(latestStore.forms.filter((f) => f.id !== id));
            if (type === 'report') latestStore.setReports(latestStore.reports.filter((r) => r.id !== id));
            if (type === 'workflow') latestStore.setWorkflows(latestStore.workflows.filter((w) => w.id !== id));

            const tabsStore = useWorkspaceTabsStore.getState();
            if (tabsStore.activeTabKey) {
              const nextView = tabsStore.closeTab(tabsStore.activeTabKey);
              handleSetView(nextView || { type: 'welcome' });
            } else {
              ui.setActiveObject(null);
              ui.setCurrentView({ type: 'welcome' });
            }
            ui.addToast('Gelöscht.', 'warning');
          }
        });
        return;
      }

      // 10. Search / Filter Toggle (Ctrl/Cmd + F or Alt + F)
      if ((mod || e.altKey) && key === 'f') {
        e.preventDefault();
        window.dispatchEvent(new CustomEvent('toggle-table-filters'));
        ui.addToast('Suchen & Ersetzen / Filterleiste geöffnet.', 'info');
        return;
      }

      // 11. Quick New Table via clean modal (Alt + N)
      if (e.altKey && key === 'n') {
        e.preventDefault();
        ui.setNameInput({
          title: 'Neue Tabelle erstellen',
          label: 'Tabellenname',
          initialValue: 'NeueTabelle',
          onConfirm: (tableName: string) => {
            const cleaned = tableName.trim();
            if (!cleaned) return;
            const newId = crypto.randomUUID();
            useProjectStore.getState().addTable({
              id: newId,
              name: cleaned,
              description: '',
              fields: [
                {
                  id: crypto.randomUUID(),
                  name: 'Id',
                  type: 'INTEGER',
                  isPrimaryKey: true,
                  isAutoIncrement: true
                }
              ]
            });
            handleSetView({ type: 'table_edit', tableId: newId });
            ui.addToast(`Tabelle "${cleaned}" erstellt und geöffnet.`, 'success');
          }
        });
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [activeObject, handleSave, handleSetView]);
}
