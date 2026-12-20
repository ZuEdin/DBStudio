import { useEffect } from 'react';
import { useProjectStore } from '../stores/useProjectStore';
import { useUIStore } from '../stores/useUIStore';
import { useGlobalShortcuts } from './useGlobalShortcuts';
import { ViewType, Table, Query, Report, Form, Chart, Workflow, IntegrationsConfig, Project, BackendConfig } from '../types/index';
import { getProjectById } from '../services/storageService';
import { sanitizeProjectName, getUniqueName } from '../utils/nameUtils';
import { createTableFromTemplate } from '../services/tableTemplateService';
import { eventBus } from '../services/eventBus';
import { useChatState } from './useChatState';
import { useAppLockingAndSync } from './controller/useAppLockingAndSync';
import { useAppContextMenu } from './controller/useAppContextMenu';
import { handleWorkflowRibbonActions } from './controller/workflowRibbonActions';
import { handleErDiagramRibbonActions } from './controller/erDiagramRibbonActions';
import { handleTableRibbonActions } from './controller/tableRibbonActions';
import { handleQueryRibbonActions } from './controller/queryRibbonActions';
import { handleGeneralRibbonActions } from './controller/generalRibbonActions';
import { createSystemLoginForm, createSystemUserMgmtForm, createSystemRegisterForm } from './controller/systemFormTemplates';

export const useAppController = () => {
  const store = useProjectStore();
  const ui = useUIStore();
  const chat = useChatState();

  const {
    currentView, setCurrentView,
    activeTab, setActiveTab,
    activeObject, setActiveObject,
    isDirty, setIsDirty,
    savePrompt, setSavePrompt
  } = ui;

  const { activeLock, readOnlyMode, setReadOnlyMode, releaseCurrentLock } = useAppLockingAndSync({
    store,
    ui,
    chat,
    activeObject,
    setActiveObject,
    setCurrentView
  });

  const handleSetView = async (view: ViewType) => {
    if (activeObject) {
      await releaseCurrentLock();
    }

    if (isDirty) {
      setSavePrompt({ show: true, targetView: view });
      return;
    }

    setCurrentView(view);

    const freshState = useProjectStore.getState();
    if (freshState.projectId) {
      try {
        localStorage.setItem(`lastView_${freshState.projectId}`, JSON.stringify(view));
      } catch (e) {
        console.warn('localStorage not available', e);
      }
    }

    let foundObject = null;
    if (view.type === 'table_data' || view.type === 'table_edit') {
      foundObject = freshState.tables.find((t) => t.id === view.tableId) || null;
    } else if (view.type === 'query_results' || view.type === 'query_designer') {
      foundObject = freshState.queries.find((q) => q.id === view.queryId) || null;
    } else if (view.type === 'form_view' || view.type === 'form_designer') {
      foundObject = freshState.forms.find((f) => f.id === view.formId) || null;
    } else if (view.type === 'report_view' || view.type === 'report_designer') {
      foundObject = freshState.reports.find((r) => r.id === view.reportId) || null;
    } else if (view.type === 'chart_view') {
      foundObject = freshState.charts.find((c) => c.id === view.chartId) || null;
    } else if (view.type === 'page_designer' || view.type === 'page_view') {
      foundObject = freshState.pages?.find((p) => p.id === view.pageId) || null;
    } else if (view.type === 'workflow_designer') {
      foundObject = freshState.workflows.find((w) => w.id === view.workflowId) || null;
    }

    if (foundObject) {
      setActiveObject(foundObject);
    } else if (view.type === 'table_create') {
      setActiveObject({
        id: 'new_table_' + Date.now(),
        name: 'NeueTabelle',
        fields: [{ id: crypto.randomUUID(), name: 'Id', type: 'INTEGER', isPrimaryKey: true, isAutoIncrement: true }],
        data: []
      });
      setReadOnlyMode(false);
    } else if (view.type === 'query_designer' && !view.queryId) {
      setActiveObject({
        id: 'new_query_' + Date.now(),
        type: 'SELECT',
        name: 'NeueAbfrage',
        nodes: [],
        columns: []
      });
      setReadOnlyMode(false);
    } else if (
      view.type === 'welcome' ||
      view.type === 'relationships' ||
      view.type === 'backend_generator' ||
      view.type === 'scheduler' ||
      view.type === 'api_import' ||
      view.type === 'live_sync' ||
      view.type === 'app_info' ||
      view.type === 'tickets_board' ||
      view.type === 'ai_swarm'
    ) {
      setActiveObject(null);
      setReadOnlyMode(false);
    }
  };

  const handleActiveObjectChange = (newObjectState: any) => {
    if (readOnlyMode) {
      ui.addToast('Schreibgeschützt.', 'error');
      return;
    }
    setActiveObject(newObjectState);
    if (!isDirty) setIsDirty(true);
  };

  const handleSave = async () => {
    if (activeObject) {
      const nameClean = (activeObject.name || '').trim();
      if (!nameClean) {
        ui.addToast('Name darf nicht leer sein.', 'error');
        return;
      }

      if ('fields' in activeObject && !('nodes' in activeObject) && !('sourceType' in activeObject)) {
        if (store.tables.some((t) => t.id !== activeObject.id && t.name.trim().toLowerCase() === nameClean.toLowerCase())) {
          ui.showMessage('Namenskonflikt', `Eine Tabelle mit dem Namen "${nameClean}" existiert bereits!`, 'error');
          return;
        }
        if (store.tables.some((t) => t.id === activeObject.id)) store.updateTable(activeObject as Table);
        else store.addTable(activeObject as Table);
      } else if ('nodes' in activeObject && 'columns' in activeObject) {
        if (store.queries.some((q) => q.id !== activeObject.id && q.name.trim().toLowerCase() === nameClean.toLowerCase())) {
          ui.showMessage('Namenskonflikt', `Eine Abfrage mit dem Namen "${nameClean}" existiert bereits!`, 'error');
          return;
        }
        const exists = store.queries.some((q) => q.id === activeObject.id);
        store.setQueries(exists ? store.queries.map((q) => (q.id === activeObject.id ? (activeObject as Query) : q)) : [...store.queries, activeObject as Query]);
      } else if ('layout' in activeObject && 'sourceType' in activeObject) {
        if (store.forms.some((f) => f.id !== activeObject.id && f.name.trim().toLowerCase() === nameClean.toLowerCase())) {
          ui.showMessage('Namenskonflikt', `Ein Formular mit dem Namen "${nameClean}" existiert bereits!`, 'error');
          return;
        }
        const exists = store.forms.some((f) => f.id === activeObject.id);
        store.setForms(exists ? store.forms.map((f) => (f.id === activeObject.id ? (activeObject as Form) : f)) : [...store.forms, activeObject as Form]);
      } else if ('layout' in activeObject && !('sourceType' in activeObject)) {
        if ((store.pages || []).some((p: any) => p.id !== activeObject.id && p.name.trim().toLowerCase() === nameClean.toLowerCase())) {
          ui.showMessage('Namenskonflikt', `Eine Seite mit dem Namen "${nameClean}" existiert bereits!`, 'error');
          return;
        }
        const exists = store.pages?.some((p: any) => p.id === activeObject.id);
        store.setPages(exists ? (store.pages || []).map((p: any) => (p.id === activeObject.id ? (activeObject as any) : p)) : [...(store.pages || []), activeObject as any]);
      } else if ('summaries' in activeObject) {
        if (store.reports.some((r) => r.id !== activeObject.id && r.name.trim().toLowerCase() === nameClean.toLowerCase())) {
          ui.showMessage('Namenskonflikt', `Ein Bericht mit dem Namen "${nameClean}" existiert bereits!`, 'error');
          return;
        }
        const exists = store.reports.some((r) => r.id === activeObject.id);
        store.setReports(exists ? store.reports.map((r) => (r.id === activeObject.id ? (activeObject as Report) : r)) : [...store.reports, activeObject as Report]);
      } else if ('config' in activeObject) {
        if (store.charts.some((c) => c.id !== activeObject.id && c.name.trim().toLowerCase() === nameClean.toLowerCase())) {
          ui.showMessage('Namenskonflikt', `Ein Diagramm mit dem Namen "${nameClean}" existiert bereits!`, 'error');
          return;
        }
        const exists = store.charts.some((c) => c.id === activeObject.id);
        store.setCharts(exists ? store.charts.map((c) => (c.id === activeObject.id ? (activeObject as Chart) : c)) : [...store.charts, activeObject as Chart]);
      } else if ('nodes' in activeObject) {
        if (store.workflows.some((w) => w.id !== activeObject.id && w.name.trim().toLowerCase() === nameClean.toLowerCase())) {
          ui.showMessage('Namenskonflikt', `Ein Workflow mit dem Namen "${nameClean}" existiert bereits!`, 'error');
          return;
        }
        const exists = store.workflows.some((w) => w.id === activeObject.id);
        store.setWorkflows(exists ? store.workflows.map((w) => (w.id === activeObject.id ? (activeObject as Workflow) : w)) : [...store.workflows, activeObject as Workflow]);
      }
      setIsDirty(false);
    }

    await store.saveProject();
    ui.addToast('Projekt gespeichert.', 'success');
    return { success: true };
  };

  useGlobalShortcuts({ activeObject, handleSave, handleSetView });

  useEffect(() => {
    const handleNavigate = (e: Event) => {
      const customEvent = e as CustomEvent;
      if (customEvent.detail) handleSetView(customEvent.detail);
    };
    window.addEventListener('navigate-app-view', handleNavigate);
    return () => window.removeEventListener('navigate-app-view', handleNavigate);
  }, [isDirty, activeObject]);

  const { handleContextMenuAction } = useAppContextMenu({
    store,
    ui,
    activeObject,
    setActiveObject,
    setCurrentView,
    handleSetView
  });

  const closeSavePrompt = async (action: 'yes' | 'no' | 'cancel') => {
    const target = savePrompt.targetView;
    setSavePrompt({ show: false, targetView: undefined });
    if (action === 'cancel') return;
    if (action === 'yes') await handleSave();
    else setIsDirty(false);
    if (target) handleSetView(target);
  };

  const handleRibbonAction = async (action: string, payload?: any) => {
    try {
      if (action.startsWith('page_')) {
        if (action === 'page_live_preview' && currentView.type === 'page_designer') {
          const pId = (currentView as any).pageId;
          if (pId) { handleSetView({ type: 'page_view', pageId: pId }); return; }
        }
        ui.setPageActionTrigger({ action, payload, timestamp: Date.now() });
        return;
      }

      if (action === 'backend_generate' || action === 'backend_export' || action.startsWith('form_') || action === 'export_form') {
        ui.setFormActionTrigger({ action, timestamp: Date.now() });
        if ((action === 'backend_generate' || action === 'backend_export') && currentView.type !== 'backend_generator') {
          handleSetView({ type: 'backend_generator' });
        }
        return;
      }

      if (action.startsWith('report_open_')) {
        eventBus.publish('REPORT_DESIGN_ACTION', { action, payload });
        return;
      }

      if (action === 'report_update_style' && activeObject) {
        const report = activeObject as Report;
        const { section, style } = payload;
        if (report.styles) {
          handleActiveObjectChange({ ...report, styles: { ...report.styles, [section]: { ...(report.styles as any)[section], ...style } } });
        }
        return;
      }

      if (action === 'report_update_settings' && activeObject) {
        handleActiveObjectChange({ ...(activeObject as Report), ...payload });
        return;
      }

      // Check sub-domain ribbon action handlers
      const wfHandled = await handleWorkflowRibbonActions({ action, currentView, activeObject, store, ui, setActiveObject, setIsDirty });
      if (wfHandled) return;

      const erdHandled = handleErDiagramRibbonActions({ action, currentView, store, ui });
      if (erdHandled) return;

      const tblHandled = handleTableRibbonActions({ action, payload, currentView, activeObject, store, ui, setActiveObject, setIsDirty, handleSetView });
      if (tblHandled) return;

      const qryHandled = handleQueryRibbonActions({ action, payload, currentView, activeObject, store, ui, setActiveObject, setIsDirty, handleSetView });
      if (qryHandled) return;

      const genHandled = await handleGeneralRibbonActions({ action, payload, currentView, activeObject, store, ui, handleSetView, handleSave });
      if (genHandled) return;

      // Project & Creation Actions
      switch (action) {
        case 'close_project':
        case 'new_db':
          ui.setConfirmationModal({
            title: 'Projekt schließen',
            confirmText: 'Änderungen verwerfen',
            confirmClass: 'bg-red-600 hover:bg-red-700 text-white font-bold',
            alternateText: 'Änderungen speichern',
            onAlternate: async () => {
              await store.saveProject();
              store.closeProject();
              setCurrentView({ type: 'welcome' });
            },
            cancelText: 'Abbrechen',
            message: 'Möchten Sie zum Startbildschirm zurückkehren? Sie können Ihre aktuellen Änderungen speichern oder verwerfen.',
            onConfirm: () => {
              store.closeProject();
              setCurrentView({ type: 'welcome' });
            }
          });
          break;

        case 'create_table': handleSetView({ type: 'table_create' }); break;
        case 'create_table_from_template':
          if (payload && payload.template) {
            const newTable = createTableFromTemplate(payload.template, store.tables, payload.withSampleData !== false);
            store.addTable(newTable);
            setActiveObject(newTable);
            handleSetView({ type: 'table_data', tableId: newTable.id });
            setIsDirty(true);
            ui.addToast(`Tabelle "${newTable.name}" aus Vorlage "${payload.template.name}" erfolgreich erstellt.`, 'success');
          }
          break;

        case 'open_table_template_manager': ui.setShowTableTemplateManager(true); break;
        case 'save_current_as_template': {
          let tableToSave: Table | null = null;
          if (activeObject && 'fields' in activeObject && !('nodes' in activeObject) && !('sourceType' in activeObject)) {
            tableToSave = activeObject as Table;
          } else if (currentView.type === 'table_data' || currentView.type === 'table_edit') {
            const tId = (currentView as any).tableId;
            tableToSave = store.tables.find((t: Table) => t.id === tId) || null;
          } else if (store.tables.length > 0) {
            tableToSave = store.tables[0];
          }
          if (tableToSave) ui.setSaveTableAsTemplateModal({ show: true, table: tableToSave });
          ui.setShowTableTemplateManager(true);
          break;
        }

        case 'tickets_board': handleSetView({ type: 'tickets_board' }); break;
        case 'ai_swarm': handleSetView({ type: 'ai_swarm' }); break;
        case 'create_table_ai': handleSetView({ type: 'table_create' }); break;
        case 'create_query': handleSetView({ type: 'query_designer' }); break;
        case 'wizard_duplicate': ui.setActiveWizard('duplicate'); break;
        case 'wizard_inconsistency': ui.setActiveWizard('inconsistency'); break;
        case 'wizard_append': ui.setActiveWizard('append'); break;
        case 'wizard_delete': ui.setActiveWizard('delete'); break;
        case 'wizard_update': ui.setActiveWizard('update'); break;
        case 'create_report': ui.setShowReportWizard(true); break;
        case 'create_form': ui.setShowFormWizard(true); break;

        case 'create_login_form': {
          const form = createSystemLoginForm();
          store.setForms([...store.forms, form]);
          setActiveObject(form);
          setCurrentView({ type: 'form_designer', formId: form.id });
          setIsDirty(true);
          break;
        }
        case 'create_usermgmt_form': {
          const userTableId = store.tables.find((t: Table) => t.name.includes('user'))?.id || '';
          const form = createSystemUserMgmtForm(userTableId);
          store.setForms([...store.forms, form]);
          setActiveObject(form);
          setCurrentView({ type: 'form_designer', formId: form.id });
          setIsDirty(true);
          break;
        }
        case 'create_register_form': {
          const form = createSystemRegisterForm();
          store.setForms([...store.forms, form]);
          setActiveObject(form);
          setCurrentView({ type: 'form_designer', formId: form.id });
          setIsDirty(true);
          break;
        }

        case 'create_page': {
          const existingNames = (store.pages || []).map((p: any) => p.name);
          const uniqueName = getUniqueName('Neue Seite', existingNames);
          const newPage: any = { id: 'page_' + crypto.randomUUID(), name: uniqueName, layout: { id: 'root', type: 'container', props: {}, children: [] } };
          store.setPages([...(store.pages || []), newPage]);
          setActiveObject(newPage);
          setCurrentView({ type: 'page_designer', pageId: newPage.id });
          setIsDirty(true);
          break;
        }

        case 'create_workflow': {
          const existingNames = (store.workflows || []).map((w: Workflow) => w.name);
          const uniqueName = getUniqueName('Neuer Workflow', existingNames);
          const newWorkflow: Workflow = { id: 'workflow_' + Date.now(), name: uniqueName, active: false, nodes: [], edges: [] };
          store.setWorkflows([...store.workflows, newWorkflow]);
          setActiveObject(newWorkflow);
          setCurrentView({ type: 'workflow_designer', workflowId: newWorkflow.id });
          setIsDirty(true);
          break;
        }
      }
    } catch (error: any) {
      ui.showMessage('Systemfehler', error.message, 'error');
    }
  };

  const handleSaveIntegrations = (newConfig: IntegrationsConfig) => {
    if (store.backendConfig) {
      store.setBackendConfig({ ...store.backendConfig, integrations: newConfig });
      void store.saveProject().then(() => ui.addToast('Integrationen gespeichert.'));
    }
  };

  return {
    db: {
      projectId: store.projectId,
      currentProjectName: store.projectName,
      dbType: store.backendConfig.dbType,
      tables: store.tables,
      queries: store.queries,
      reports: store.reports,
      forms: store.forms,
      workflows: store.workflows,
      relationships: store.relationships,
      pages: store.pages,
      charts: store.charts,
      loadProject: async (project: Project) => {
        const full = await getProjectById(project.id);
        store.loadProject(full || project);
      },
      createNewDatabase: store.createNew,
      saveTable: (t: any, mode: any) => (mode === 'create' ? store.addTable(t) : store.updateTable(t)),
      saveQuery: (q: any) => store.setQueries([...store.queries, q]),
      saveReport: (r: any) => store.setReports([...store.reports, r]),
      saveForm: (f: any) => store.setForms([...store.forms, f]),
      saveWorkflow: (w: any) => store.setWorkflows([...store.workflows, w]),
      deleteRelationship: (id: string) => store.setRelationships(store.relationships.filter((r) => r.id !== id)),
      updateRelationship: (rel: any) => store.setRelationships(store.relationships.map((r) => (r.id === rel.id ? rel : r))),
      setRelationships: store.setRelationships,
      executeQuery: store.executeQuery,
      exportProject: async (conf: BackendConfig) => {
        if (!store.projectId) return;
        const project: Project = {
          id: store.projectId,
          name: store.projectName,
          lastModified: Date.now(),
          isCloud: false,
          data: {
            tables: store.tables,
            queries: store.queries,
            reports: store.reports,
            forms: store.forms,
            charts: store.charts,
            workflows: store.workflows,
            relationships: store.relationships,
            layout: store.layout,
            tableGroups: store.tableGroups,
            backendConfig: conf || store.backendConfig,
            lastSnapshot: store.lastSnapshot,
            pages: store.pages
          }
        };
        const dataStr = JSON.stringify(project, null, 2);
        const blob = new Blob([dataStr], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const linkElement = document.createElement('a');
        linkElement.href = url;
        linkElement.download = `${sanitizeProjectName(store.projectName)}.dbsp`;
        linkElement.click();
        URL.revokeObjectURL(url);
        ui.addToast('Projekt als .dbsp exportiert.', 'success');
      }
    },
    currentView, activeTab, setActiveTab, activeObject, isDirty,
    backendConfig: store.backendConfig, setBackendConfig: store.setBackendConfig,
    savePrompt,
    ...ui,
    relationshipNodes: store.layout || [],
    setRelationshipNodes: store.setLayout,
    ...chat,
    onSaveElectronSettings: (s: any) => {
      if (store.backendConfig) store.setBackendConfig({ ...store.backendConfig, electronSettings: s });
      ui.setShowElectronSettings(false);
    },
    onCloseElectronSettings: () => ui.setShowElectronSettings(false),
    onSaveDeploymentConfig: (c: any) => {
      if (store.backendConfig) store.setBackendConfig({ ...store.backendConfig, deploymentConfig: c });
    },
    onDeploy: () => {
      ui.setShowDeploymentModal(false);
      ui.setFormActionTrigger({ action: 'backend_generate', timestamp: Date.now() });
    },
    electronSettings: store.backendConfig?.electronSettings || { includeBackend: true, bundleFrontend: true },
    onSaveIntegrations: handleSaveIntegrations,
    onSaveWizardQuery: (q: any) => {
      store.setQueries([...store.queries, q]);
      ui.setActiveWizard(null);
      handleSetView({ type: 'query_designer', queryId: q.id });
    },
    onExecuteAppend: () => {},
    onExecuteDelete: () => {},
    onUpdateTable: store.updateTable,
    handleSetView, handleActiveObjectChange, handleSave, handleRibbonAction,
    closeSavePrompt, handleContextMenuAction,
    onSnapshot: store.snapshot,
    onUpdateEnvironments: (e: any) => {
      if (store.backendConfig) store.setBackendConfig({ ...store.backendConfig, environments: e });
    },
    onUpdateCommercial: (w: any, m: any, l: any) => {
      if (store.backendConfig) store.setBackendConfig({ ...store.backendConfig, whitelabel: w, multiTenancy: m, licensing: l });
    },
    lastSnapshot: store.lastSnapshot,
    activeLock
  };
};
