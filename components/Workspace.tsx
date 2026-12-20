import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { useShallow } from 'zustand/react/shallow';
import { useTranslation } from 'react-i18next';
import { Table, ViewType } from '../types/index';
import { CommandPalette } from './CommandPalette';
import { ViewRouter } from './ViewRouter';
import { ErrorBoundary } from './common/ErrorBoundary';
import { WorkspaceTabBar } from './workspace/WorkspaceTabBar';
import { SplitViewPane } from './workspace/SplitViewPane';
import { useProjectStore } from '../stores/useProjectStore';
import { useUIStore } from '../stores/useUIStore';
import { useWorkspaceTabsStore, WorkspaceTab } from '../stores/useWorkspaceTabsStore';

interface WorkspaceProps {
  onSetView: (view: any) => void;
  onActiveObjectChange: (obj: any) => void;
  onAction?: (action: string, payload?: any) => void;
}

export const Workspace: React.FC<WorkspaceProps> = ({
  onSetView,
  onActiveObjectChange,
  onAction
}) => {
  const { t } = useTranslation();
  const {
    projectId,
    tables,
    queries,
    reports,
    forms,
    charts,
    workflows,
    pages,
    relationships,
    setRelationships,
    executeQuery,
    addTable,
    updateTable,
    setLayout: onUpdateRelationshipNodes,
    backendConfig,
    setBackendConfig,
    setWorkflows,
    canvasNodes
  } = useProjectStore(
    useShallow((s) => ({
      projectId: s.projectId,
      tables: s.tables,
      queries: s.queries,
      reports: s.reports,
      forms: s.forms,
      charts: s.charts,
      workflows: s.workflows,
      pages: s.pages,
      relationships: s.relationships,
      setRelationships: s.setRelationships,
      executeQuery: s.executeQuery,
      addTable: s.addTable,
      updateTable: s.updateTable,
      setLayout: s.setLayout,
      backendConfig: s.backendConfig,
      setBackendConfig: s.setBackendConfig,
      setWorkflows: s.setWorkflows,
      canvasNodes: s.layout
    }))
  );

  const {
    currentView,
    activeObject,
    isDirty,
    formActionTrigger,
    setFormActionTrigger,
    setConfirmationModal,
    showMessage
  } = useUIStore(
    useShallow((s) => ({
      currentView: s.currentView,
      activeObject: s.activeObject,
      isDirty: s.isDirty,
      formActionTrigger: s.formActionTrigger,
      setFormActionTrigger: s.setFormActionTrigger,
      setConfirmationModal: s.setConfirmationModal,
      showMessage: s.showMessage
    }))
  );

  const {
    openTabs,
    activeTabKey,
    splitTabKey,
    isSplitView,
    syncViewToTab,
    updateActiveTabMeta,
    closeTab,
    closeOtherTabs,
    closeAllTabs,
    reorderTabs,
    toggleSplitView,
    setSplitTabKey,
    openInSplitView,
    resetTabsForProject
  } = useWorkspaceTabsStore(
    useShallow((s) => ({
      openTabs: s.openTabs,
      activeTabKey: s.activeTabKey,
      splitTabKey: s.splitTabKey,
      isSplitView: s.isSplitView,
      syncViewToTab: s.syncViewToTab,
      updateActiveTabMeta: s.updateActiveTabMeta,
      closeTab: s.closeTab,
      closeOtherTabs: s.closeOtherTabs,
      closeAllTabs: s.closeAllTabs,
      reorderTabs: s.reorderTabs,
      toggleSplitView: s.toggleSplitView,
      setSplitTabKey: s.setSplitTabKey,
      openInSplitView: s.openInSplitView,
      resetTabsForProject: s.resetTabsForProject
    }))
  );

  const [showCommandPalette, setShowCommandPalette] = useState(false);
  const [exportTrigger, setExportTrigger] = useState(0);
  const [generateTrigger, setGenerateTrigger] = useState(0);

  // Reset open tabs when switching projects
  useEffect(() => {
    resetTabsForProject();
  }, [projectId, resetTabsForProject]);

  // Listen for Command Palette toggle & Escape
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setShowCommandPalette(false);
      }
    };
    const handleToggleEvent = () => {
      setShowCommandPalette((p) => !p);
    };
    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('toggle-command-palette', handleToggleEvent);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('toggle-command-palette', handleToggleEvent);
    };
  }, []);

  useEffect(() => {
    if (formActionTrigger?.action === 'backend_export') {
      setExportTrigger(formActionTrigger.timestamp || Date.now());
      setFormActionTrigger(undefined);
    } else if (formActionTrigger?.action === 'backend_generate') {
      setGenerateTrigger(formActionTrigger.timestamp || Date.now());
      setFormActionTrigger(undefined);
    }
  }, [formActionTrigger, setFormActionTrigger]);

  const resolveTitleForView = useCallback(
    (view: ViewType, obj?: any): string => {
      if (obj?.name) {
        if (view.type === 'table_edit') return `${obj.name} (${t('workspace.mode_design', 'Entwurf')})`;
        if (view.type === 'query_designer') return `${obj.name} (${t('workspace.mode_design', 'Entwurf')})`;
        if (view.type === 'form_designer') return `${obj.name} (${t('workspace.mode_design', 'Entwurf')})`;
        if (view.type === 'report_designer') return `${obj.name} (${t('workspace.mode_design', 'Entwurf')})`;
        return obj.name;
      }

      switch (view.type) {
        case 'table_data':
        case 'table_edit': {
          const tbl = tables.find((x) => x.id === (view as any).tableId);
          return tbl
            ? view.type === 'table_edit'
              ? `${tbl.name} (${t('workspace.mode_design', 'Entwurf')})`
              : tbl.name
            : t('sidebar.tables', 'Tabelle');
        }
        case 'table_create':
          return t('workspace.views.table_create', 'Neue Tabelle');
        case 'query_designer':
        case 'query_results': {
          const q = queries.find((x) => x.id === (view as any).queryId);
          return q
            ? view.type === 'query_designer'
              ? `${q.name} (${t('workspace.mode_design', 'Entwurf')})`
              : q.name
            : t('workspace.views.query_designer', 'Neue Abfrage');
        }
        case 'form_designer':
        case 'form_view': {
          const f = forms.find((x) => x.id === (view as any).formId);
          return f ? f.name : t('sidebar.forms', 'Formular');
        }
        case 'report_designer':
        case 'report_view': {
          const r = reports.find((x) => x.id === (view as any).reportId);
          return r ? r.name : t('sidebar.reports', 'Bericht');
        }
        case 'chart_view': {
          const c = charts?.find((x) => x.id === (view as any).chartId);
          return c ? c.name : t('sidebar.charts', 'Diagramm');
        }
        case 'workflow_designer': {
          const w = workflows.find((x) => x.id === (view as any).workflowId);
          return w ? w.name : 'Workflow';
        }
        case 'page_designer':
        case 'page_view': {
          const p = pages?.find((x) => x.id === (view as any).pageId);
          return p ? p.name : 'Page';
        }
        case 'relationships':
          return t('workspace.views.relationships', 'Beziehungen');
        case 'backend_generator':
          return t('workspace.views.backend_generator', 'App & Code Generator');
        case 'navigation_designer':
          return t('workspace.views.navigation_designer', 'Navigations-Designer');
        case 'scheduler':
          return t('workspace.views.scheduler', 'Zeitplaner (Jobs)');
        case 'api_import':
          return t('workspace.views.api_import', 'API Import');
        case 'live_sync':
          return t('workspace.views.live_sync', 'Live Datenbank-Sync');
        case 'api_routing_designer':
          return t('workspace.views.api_routing_designer', 'API Routing');
        case 'lifecycle_designer':
          return t('workspace.views.lifecycle_designer', 'Lifecycle Designer');
        case 'multi_tenancy_wizard':
          return t('workspace.views.multi_tenancy_wizard', 'Multi-Tenant Wizard');
        case 'data_seeder_view':
          return t('workspace.views.data_seeder_view', 'Data Seeder');
        case 'project_management':
          return t('workspace.views.project_management', 'Projekte & Requirements');
        case 'tickets_board':
          return t('workspace.views.tickets_board', 'Team-Aufgaben & Tickets');
        case 'audit_trail':
          return t('workspace.views.audit_trail', 'Audit Trail');
        case 'roadmap_view':
          return t('workspace.views.roadmap_view', 'Roadmap');
        case 'dbstudio_backend':
          return t('workspace.views.dbstudio_backend', 'DB Studio Backend');
        case 'version_control':
          return t('workspace.views.version_control', 'Versionierung');
        case 'app_info':
          return t('workspace.views.app_info', 'App-Informationen');
        default:
          return view.type;
      }
    },
    [tables, queries, forms, reports, charts, workflows, pages, t]
  );

  // Sync currentView into openTabs
  useEffect(() => {
    const title = resolveTitleForView(currentView, activeObject);
    syncViewToTab(currentView, title, isDirty);
  }, [currentView, activeObject, isDirty, resolveTitleForView, syncViewToTab]);

  // Keep active tab dirty/title metadata updated
  useEffect(() => {
    if (currentView.type !== 'welcome') {
      updateActiveTabMeta(resolveTitleForView(currentView, activeObject), isDirty);
    }
  }, [activeObject, isDirty, currentView, resolveTitleForView, updateActiveTabMeta]);

  const resolveObjectForView = useCallback(
    (view: ViewType) => {
      if ('tableId' in view && view.tableId) return tables.find((x) => x.id === view.tableId) || null;
      if ('queryId' in view && view.queryId) return queries.find((x) => x.id === view.queryId) || null;
      if ('formId' in view && view.formId) return forms.find((x) => x.id === view.formId) || null;
      if ('reportId' in view && view.reportId) return reports.find((x) => x.id === view.reportId) || null;
      if ('chartId' in view && view.chartId) return charts?.find((x) => x.id === view.chartId) || null;
      if ('workflowId' in view && view.workflowId) return workflows.find((x) => x.id === view.workflowId) || null;
      return null;
    },
    [tables, queries, forms, reports, charts, workflows]
  );

  const handleCloseTab = useCallback(
    (key: string) => {
      const nextView = closeTab(key);
      if (nextView) {
        onSetView(nextView);
      }
    },
    [closeTab, onSetView]
  );

  const handleSelectTab = useCallback(
    (tab: WorkspaceTab) => {
      onSetView(tab.view);
    },
    [onSetView]
  );

  const saveTable = (table: Table, mode: 'create' | 'edit') => {
    if (mode === 'create') addTable(table);
    else updateTable(table);
  };

  const onDeleteRelationship = (id: string) =>
    setRelationships(relationships.filter((r) => r.id !== id));
  const onUpdateRelationship = (rel: any) =>
    setRelationships(relationships.map((r) => (r.id === rel.id ? rel : r)));
  const onMoveRelationshipNode = (id: string, x: number, y: number) => {
    const nodes = (canvasNodes || []).map((n) => (n.id === id ? { ...n, x, y } : n));
    onUpdateRelationshipNodes(nodes);
  };

  const activeTitle = resolveTitleForView(currentView, activeObject);
  const viewResetKey = `${currentView.type}_${activeObject?.id || ''}`;

  const splitTab = useMemo(
    () => openTabs.find((tab) => tab.key === splitTabKey) || null,
    [openTabs, splitTabKey]
  );
  const availableSplitTabs = useMemo(
    () => openTabs.filter((tab) => tab.key !== activeTabKey),
    [openTabs, activeTabKey]
  );

  const handleSwapPanes = () => {
    if (!splitTab || !activeTabKey) return;
    const previousActiveKey = activeTabKey;
    onSetView(splitTab.view);
    setSplitTabKey(previousActiveKey);
  };

  const sharedRouterProps = {
    tables,
    queries,
    reports,
    forms,
    workflows,
    pages,
    canvasNodes,
    relationships,
    onSetView,
    onActiveObjectChange,
    onDeleteRelationship,
    onUpdateRelationship,
    onMoveRelationshipNode,
    onUpdateRelationshipNodes,
    setRelationships,
    executeQuery,
    saveTable,
    showConfirmation: (title: string, m: string, c: () => void, ct?: string, cc?: string) =>
      setConfirmationModal({ title, message: m, onConfirm: c, confirmText: ct, confirmClass: cc }),
    formActionTrigger,
    backendConfig,
    onUpdateBackendConfig: setBackendConfig,
    exportTrigger,
    generateTrigger,
    showMessage,
    onOpenDeployment: () => {},
    onUpdateWorkflow: (wf: any) => setWorkflows(workflows.map((w) => (w.id === wf.id ? wf : w))),
    activeLock: null
  };

  return (
    <div className="flex-1 relative bg-slate-200 dark:bg-slate-950 overflow-hidden flex flex-col transition-colors duration-300">
      <div className="print:hidden">
        <CommandPalette
          isOpen={showCommandPalette}
          onClose={() => setShowCommandPalette(false)}
          tables={tables}
          queries={queries}
          reports={reports}
          forms={forms}
          charts={charts || []}
          pages={pages || []}
          workflows={workflows}
          openTabs={openTabs}
          onNavigateView={(view) => onSetView(view)}
          onAction={onAction}
          onCreateTable={(name) => {
            const newId = crypto.randomUUID();
            saveTable(
              {
                id: newId,
                name,
                fields: [
                  {
                    id: crypto.randomUUID(),
                    name: 'id',
                    type: 'INTEGER',
                    isPrimaryKey: true,
                    isAutoIncrement: true
                  }
                ]
              },
              'create'
            );
            onSetView({ type: 'table_edit', tableId: newId });
          }}
        />
      </div>

      <WorkspaceTabBar
        openTabs={openTabs}
        activeTabKey={activeTabKey}
        splitTabKey={splitTabKey}
        isSplitView={isSplitView}
        onSelectTab={handleSelectTab}
        onCloseTab={handleCloseTab}
        onCloseOtherTabs={closeOtherTabs}
        onCloseAllTabs={closeAllTabs}
        onReorderTabs={reorderTabs}
        onToggleSplitView={toggleSplitView}
        onOpenInSplitView={openInSplitView}
        onGoHome={() => onSetView({ type: 'welcome' })}
        onOpenCommandPalette={() => setShowCommandPalette(true)}
      />

      <div
        className={`flex-1 relative overflow-hidden min-h-0 print:overflow-visible ${
          isSplitView
            ? 'grid grid-cols-1 lg:grid-cols-2 divide-y lg:divide-y-0 lg:divide-x divide-slate-300 dark:divide-slate-800'
            : 'flex flex-col'
        }`}
      >
        <div className="flex-1 relative overflow-hidden flex flex-col min-h-0 min-w-0">
          <ErrorBoundary
            scope={activeTitle || t('workspace.scope_default', 'Arbeitsbereich')}
            variant="view"
            resetKey={viewResetKey}
            onNavigateHome={() => onSetView({ type: 'welcome' })}
          >
            <ViewRouter
              {...sharedRouterProps}
              currentView={currentView}
              activeObject={activeObject}
            />
          </ErrorBoundary>
        </div>

        {isSplitView && (
          <SplitViewPane
            splitTab={splitTab}
            availableTabs={availableSplitTabs}
            onSelectSplitTab={(key) => setSplitTabKey(key)}
            onSwapPanes={handleSwapPanes}
            onCloseSplit={toggleSplitView}
          >
            {splitTab && (
              <ViewRouter
                {...sharedRouterProps}
                currentView={splitTab.view}
                activeObject={resolveObjectForView(splitTab.view)}
                onActiveObjectChange={() => {}}
              />
            )}
          </SplitViewPane>
        )}
      </div>
    </div>
  );
};
