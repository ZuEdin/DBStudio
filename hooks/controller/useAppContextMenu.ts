import * as XLSX from 'xlsx';
import { Table, Query, Form, Report, Chart, Workflow, ViewType } from '../../types/index';

interface UseAppContextMenuParams {
  store: any;
  ui: any;
  activeObject: any;
  setActiveObject: (obj: any) => void;
  setCurrentView: (view: ViewType) => void;
  handleSetView: (view: ViewType) => void;
}

export const useAppContextMenu = ({
  store,
  ui,
  activeObject,
  setActiveObject,
  setCurrentView,
  handleSetView
}: UseAppContextMenuParams) => {
  const handleContextMenuAction = (
    action: 'view' | 'view_data' | 'export' | 'rename' | 'duplicate' | 'delete'
  ) => {
    if (!ui.itemContextMenu) return;
    const { type, id } = ui.itemContextMenu;
    ui.setItemContextMenu(null);

    if (action === 'delete') {
      let objectName = 'Unbekannt';
      let isUsedInRelationship = false;

      if (type === 'table') {
        const tableObj = store.tables.find((t: Table) => t.id === id);
        objectName = tableObj?.name || 'Tabelle';
        isUsedInRelationship = store.relationships.some(
          (rel: any) => rel.fromTableId === id || rel.toTableId === id
        );
      } else if (type === 'query') {
        objectName = store.queries.find((q: Query) => q.id === id)?.name || 'Abfrage';
      } else if (type === 'form') {
        objectName = store.forms.find((f: Form) => f.id === id)?.name || 'Formular';
      } else if (type === 'report') {
        objectName = store.reports.find((r: Report) => r.id === id)?.name || 'Bericht';
      } else if (type === 'workflow') {
        objectName = store.workflows.find((w: Workflow) => w.id === id)?.name || 'Workflow';
      } else if (type === 'page') {
        objectName = store.pages?.find((p: any) => p.id === id)?.name || 'Page';
      }

      const baseMessage = `Möchten Sie "${objectName}" wirklich löschen?`;
      const message = isUsedInRelationship
        ? `Die Tabelle "${objectName}" wird in einer oder mehreren Beziehungen verwendet. Wenn Sie sie löschen, werden diese Beziehungen möglicherweise ungültig. Möchten Sie die Tabelle trotzdem löschen?`
        : baseMessage;

      ui.setConfirmationModal({
        title: `${type === 'table' ? 'Tabelle' : 'Objekt'} löschen`,
        message,
        onConfirm: () => {
          if (type === 'table') {
            store.setTables(store.tables.filter((t: Table) => t.id !== id));
            store.setRelationships(
              store.relationships.filter(
                (rel: any) => rel.fromTableId !== id && rel.toTableId !== id
              )
            );
          }
          if (type === 'query') store.setQueries(store.queries.filter((q: Query) => q.id !== id));
          if (type === 'form') store.setForms(store.forms.filter((f: Form) => f.id !== id));
          if (type === 'report') store.setReports(store.reports.filter((r: Report) => r.id !== id));
          if (type === 'workflow') store.setWorkflows(store.workflows.filter((w: Workflow) => w.id !== id));
          if (type === 'page' && store.pages) store.setPages(store.pages.filter((p: any) => p.id !== id));

          if (activeObject?.id === id) {
            setActiveObject(null);
            setCurrentView({ type: 'welcome' });
          }
          ui.addToast('Gelöscht.', 'warning');
        }
      });
    }

    if (action === 'duplicate') {
      const newId = crypto.randomUUID();
      if (type === 'table') {
        const obj = store.tables.find((t: Table) => t.id === id);
        if (obj) store.setTables([...store.tables, { ...obj, id: newId, name: `${obj.name}_Kopie` }]);
      }
      if (type === 'query') {
        const obj = store.queries.find((t: Query) => t.id === id);
        if (obj) store.setQueries([...store.queries, { ...obj, id: newId, name: `${obj.name}_Kopie` }]);
      }
      if (type === 'form') {
        const obj = store.forms.find((t: Form) => t.id === id);
        if (obj) store.setForms([...store.forms, { ...obj, id: newId, name: `${obj.name}_Kopie` }]);
      }
      if (type === 'report') {
        const obj = store.reports.find((t: Report) => t.id === id);
        if (obj) store.setReports([...store.reports, { ...obj, id: newId, name: `${obj.name}_Kopie` }]);
      }
      if (type === 'chart') {
        const obj = store.charts?.find((t: Chart) => t.id === id);
        if (obj) store.setCharts([...(store.charts || []), { ...obj, id: newId, name: `${obj.name}_Kopie` }]);
      }
      if (type === 'workflow') {
        const obj = store.workflows.find((t: Workflow) => t.id === id);
        if (obj) store.setWorkflows([...store.workflows, { ...obj, id: newId, name: `${obj.name}_Kopie` }]);
      }
      if (type === 'page') {
        const obj = store.pages?.find((t: any) => t.id === id);
        if (obj) store.setPages([...(store.pages || []), { ...obj, id: newId, name: `${obj.name}_Kopie` }]);
      }
      ui.addToast('Erfolgreich dupliziert.', 'success');
    }

    if (action === 'rename') {
      let currentName = '';
      if (type === 'table') currentName = store.tables.find((t: Table) => t.id === id)?.name || '';
      if (type === 'query') currentName = store.queries.find((q: Query) => q.id === id)?.name || '';
      if (type === 'form') currentName = store.forms.find((f: Form) => f.id === id)?.name || '';
      if (type === 'report') currentName = store.reports.find((r: Report) => r.id === id)?.name || '';
      if (type === 'workflow') currentName = store.workflows.find((w: Workflow) => w.id === id)?.name || '';

      ui.setNameInput({
        title: 'Umbenennen',
        label: 'Neuer Name',
        initialValue: currentName,
        onConfirm: (newName: string) => {
          const nameClean = newName.trim();
          if (!nameClean) {
            ui.addToast('Name darf nicht leer sein.', 'error');
            return;
          }

          const isDuplicate = (() => {
            const lower = nameClean.toLowerCase();
            if (type === 'table') return store.tables.some((t: Table) => t.id !== id && t.name.trim().toLowerCase() === lower);
            if (type === 'query') return store.queries.some((q: Query) => q.id !== id && q.name.trim().toLowerCase() === lower);
            if (type === 'form') return store.forms.some((f: Form) => f.id !== id && f.name.trim().toLowerCase() === lower);
            if (type === 'report') return store.reports.some((r: Report) => r.id !== id && r.name.trim().toLowerCase() === lower);
            if (type === 'workflow') return store.workflows.some((w: Workflow) => w.id !== id && w.name.trim().toLowerCase() === lower);
            if (type === 'page' && store.pages) return store.pages.some((p: any) => p.id !== id && p.name.trim().toLowerCase() === lower);
            return false;
          })();

          if (isDuplicate) {
            ui.showMessage('Namenskonflikt', `Ein Objekt mit dem Namen "${nameClean}" existiert bereits!`, 'error');
            return;
          }

          if (type === 'table') store.setTables(store.tables.map((t: Table) => (t.id === id ? { ...t, name: nameClean } : t)));
          if (type === 'query') store.setQueries(store.queries.map((q: Query) => (q.id === id ? { ...q, name: nameClean } : q)));
          if (type === 'form') store.setForms(store.forms.map((f: Form) => (f.id === id ? { ...f, name: nameClean } : f)));
          if (type === 'report') store.setReports(store.reports.map((r: Report) => (r.id === id ? { ...r, name: nameClean } : r)));
          if (type === 'workflow') store.setWorkflows(store.workflows.map((w: Workflow) => (w.id === id ? { ...w, name: nameClean } : w)));
          if (type === 'page' && store.pages) store.setPages(store.pages.map((p: any) => (p.id === id ? { ...p, name: nameClean } : p)));
          ui.setNameInput(null);
        },
        onCancel: () => ui.setNameInput(null)
      });
    }

    if (action === 'view') {
      if (type === 'table') handleSetView({ type: 'table_edit', tableId: id });
      if (type === 'query') handleSetView({ type: 'query_designer', queryId: id });
      if (type === 'form') handleSetView({ type: 'form_designer', formId: id });
      if (type === 'report') handleSetView({ type: 'report_designer', reportId: id });
      if (type === 'workflow') handleSetView({ type: 'workflow_designer', workflowId: id });
      if (type === 'chart') handleSetView({ type: 'chart_view', chartId: id });
      if (type === 'page') handleSetView({ type: 'page_designer', pageId: id });
    }

    if (action === 'view_data') {
      if (type === 'table') handleSetView({ type: 'table_data', tableId: id });
      if (type === 'query') handleSetView({ type: 'query_results', queryId: id });
      if (type === 'form') handleSetView({ type: 'form_view', formId: id });
      if (type === 'report') handleSetView({ type: 'report_view', reportId: id });
    }

    if (action === 'export') {
      if (type === 'table' || type === 'query') {
        let data: any[] = [];
        let fileName = 'export';
        if (type === 'table') {
          const t = store.tables.find((x: Table) => x.id === id);
          if (t) { data = t.data || []; fileName = t.name; }
        } else {
          const q = store.queries.find((x: Query) => x.id === id);
          if (q) { data = store.executeQuery(q); fileName = q.name; }
        }

        if (data.length === 0) {
          ui.addToast('Keine Daten zum Exportieren.', 'warning');
          return;
        }

        const ws = XLSX.utils.json_to_sheet(data);
        const wb = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(wb, ws, 'Daten');
        XLSX.writeFile(wb, `${fileName}.xlsx`);
        ui.addToast(`${fileName} als Excel exportiert.`, 'success');
      } else {
        let obj = null;
        if (type === 'form') obj = store.forms.find((x: Form) => x.id === id);
        if (type === 'report') obj = store.reports.find((x: Report) => x.id === id);
        if (type === 'workflow') obj = store.workflows.find((x: Workflow) => x.id === id);
        if (type === 'chart') obj = store.charts?.find((x: Chart) => x.id === id);
        if (type === 'page') obj = store.pages?.find((x: any) => x.id === id);

        if (obj) {
          const dataStr = JSON.stringify(obj, null, 2);
          const blob = new Blob([dataStr], { type: 'application/json' });
          const url = URL.createObjectURL(blob);
          const a = document.createElement('a');
          a.href = url;
          a.download = `${obj.name}_${type}_def.json`;
          a.click();
          URL.revokeObjectURL(url);
          ui.addToast(`${type} Definition exportiert.`, 'success');
        }
      }
    }
  };

  return { handleContextMenuAction };
};
