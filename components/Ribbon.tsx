import React, { useState, useEffect } from 'react';
import { useShallow } from 'zustand/react/shallow';
import { ChevronDown, ChevronUp, HelpCircle, Shield } from 'lucide-react';
import { ConnectionSettingsModal } from './modals/ConnectionSettingsModal';
import { useTranslation } from 'react-i18next';
import { useProjectStore } from '../stores/useProjectStore';
import { useUIStore } from '../stores/useUIStore';
import {
  useWorkspaceTabsStore,
  isRibbonTabVisibleInProfile
} from '../stores/useWorkspaceTabsStore';
import { WorkspaceProfileSwitcher } from './ribbon/WorkspaceProfileSwitcher';

// Tabs
import { FileTab } from './ribbon/tabs/FileTab';
import { HomeTab } from './ribbon/tabs/HomeTab';
import { CreateTab } from './ribbon/tabs/CreateTab';
import { PagesTab } from './ribbon/tabs/PagesTab';
import { ExternalDataTab } from './ribbon/tabs/ExternalDataTab';
import { DeployTab } from './ribbon/tabs/DeployTab';
import { TableDesignTab } from './ribbon/tabs/TableDesignTab';
import { QueryDesignTab } from './ribbon/tabs/QueryDesignTab';
import { FormDesignTab } from './ribbon/tabs/FormDesignTab';
import { ReportDesignTab } from './ribbon/tabs/ReportDesignTab';
import { WorkflowDesignTab } from './ribbon/tabs/WorkflowDesignTab';
import { ERDiagramTab } from './ribbon/tabs/ERDiagramTab';
import { ProjectsTab } from './ribbon/tabs/ProjectsTab';
import { PageDesignTab } from './ribbon/tabs/PageDesignTab';
import { SecurityTab } from './ribbon/tabs/SecurityTab';

interface RibbonProps {
  onAction: (action: string, payload?: any) => void;
}

const STATIC_PROFILE_TABS = new Set(['file', 'home', 'create', 'external', 'pages', 'projekte', 'security', 'deploy']);

export const Ribbon: React.FC<RibbonProps> = ({ onAction }) => {
  const { backendConfig, setBackendConfig } = useProjectStore(
    useShallow((s) => ({
      backendConfig: s.backendConfig,
      setBackendConfig: s.setBackendConfig
    }))
  );
  const {
    activeTab,
    setActiveTab,
    currentViewType,
    isOpen,
    setIsOpen,
    setIsBackstageOpen,
    setBackstageActiveTab,
    setShowButtonInfoModal
  } = useUIStore(
    useShallow((s) => ({
      activeTab: s.activeTab,
      setActiveTab: s.setActiveTab,
      currentViewType: s.currentView.type,
      isOpen: s.isRibbonOpen,
      setIsOpen: s.setIsRibbonOpen,
      setIsBackstageOpen: s.setIsBackstageOpen,
      setBackstageActiveTab: s.setBackstageActiveTab,
      setShowButtonInfoModal: s.setShowButtonInfoModal
    }))
  );
  const workspaceProfile = useWorkspaceTabsStore((s) => s.workspaceProfile);
  const currentDbType = backendConfig?.dbType || 'SQLITE';

  const [showConnectionModal, setShowConnectionModal] = useState(false);
  const { t } = useTranslation();

  const toggleRibbon = () => setIsOpen(!isOpen);

  // Fallback to 'home' if the active static tab is hidden by a profile switch
  useEffect(() => {
    if (STATIC_PROFILE_TABS.has(activeTab) && !isRibbonTabVisibleInProfile(activeTab, workspaceProfile)) {
      setActiveTab('home');
    }
  }, [activeTab, workspaceProfile, setActiveTab]);

  // Automatically switch to matching context tab when opening an object
  useEffect(() => {
    if (currentViewType === 'table_edit' || currentViewType === 'table_create' || currentViewType === 'table_data') {
      setActiveTab('table_design');
    } else if (currentViewType === 'query_designer' || currentViewType === 'query_results') {
      setActiveTab('query_design');
    } else if (currentViewType === 'form_designer' || currentViewType === 'form_view') {
      setActiveTab('form_design');
    } else if (currentViewType === 'report_designer' || currentViewType === 'report_view') {
      setActiveTab('report_design');
    } else if (currentViewType === 'workflow_designer') {
      setActiveTab('workflow_design');
    } else if (currentViewType === 'page_designer' || currentViewType === 'page_view') {
      setActiveTab('page_design');
    } else if (currentViewType === 'relationships') {
      setActiveTab('er_diagram');
    } else {
      setActiveTab('home');
    }
  }, [currentViewType, setActiveTab]);

  const renderActiveTab = () => {
    switch (activeTab) {
      case 'file':
        return <FileTab onAction={onAction} currentDbType={currentDbType} />;
      case 'home':
        return <HomeTab onAction={onAction} />;
      case 'create':
        return <CreateTab onAction={onAction} />;
      case 'pages':
        return <PagesTab onAction={onAction} />;
      case 'page_design':
        if (currentViewType === 'page_designer' || currentViewType === 'page_view') {
          return <PageDesignTab onAction={onAction} />;
        }
        return <HomeTab onAction={onAction} />;
      case 'external':
        return <ExternalDataTab onAction={onAction} />;
      case 'deploy':
        if (!backendConfig || !setBackendConfig) return <HomeTab onAction={onAction} />;
        return (
          <DeployTab
            onAction={onAction}
            backendConfig={backendConfig}
            setBackendConfig={setBackendConfig}
            onOpenSettings={() => setShowConnectionModal(true)}
          />
        );
      case 'table_design':
        if (currentViewType === 'table_edit' || currentViewType === 'table_create' || currentViewType === 'table_data') {
          return <TableDesignTab onAction={onAction} />;
        }
        return <HomeTab onAction={onAction} />;
      case 'query_design':
        if (currentViewType === 'query_designer' || currentViewType === 'query_results') {
          return <QueryDesignTab onAction={onAction} />;
        }
        return <HomeTab onAction={onAction} />;
      case 'form_design':
        if (currentViewType === 'form_designer' || currentViewType === 'form_view') {
          return <FormDesignTab onAction={onAction} />;
        }
        return <HomeTab onAction={onAction} />;
      case 'report_design':
        if (currentViewType === 'report_designer' || currentViewType === 'report_view') {
          return <ReportDesignTab onAction={onAction} />;
        }
        return <HomeTab onAction={onAction} />;
      case 'workflow_design':
        if (currentViewType === 'workflow_designer') {
          return <WorkflowDesignTab onAction={onAction} />;
        }
        return <HomeTab onAction={onAction} />;
      case 'er_diagram':
        if (currentViewType === 'relationships') {
          return <ERDiagramTab onAction={onAction} />;
        }
        return <HomeTab onAction={onAction} />;
      case 'projekte':
        return <ProjectsTab onAction={onAction} />;
      case 'security':
        return <SecurityTab onAction={onAction} />;
      default:
        return <HomeTab onAction={onAction} />;
    }
  };

  const getTabClass = (tabName: string, accentBorder?: string) => {
    const isActive = activeTab === tabName;
    const border = accentBorder ? `border-t-2 ${accentBorder}` : '';
    if (isActive) {
      return `px-4 py-1.5 rounded-t-lg text-sm whitespace-nowrap shrink-0 font-semibold bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs transition-colors cursor-pointer ${border}`;
    }
    return `px-4 py-1.5 rounded-t-lg text-sm whitespace-nowrap shrink-0 text-slate-300 dark:text-slate-400 hover:text-white hover:bg-slate-700/70 dark:hover:bg-slate-800/70 transition-colors cursor-pointer ${border}`;
  };

  const getContextTabClass = (tabName: string, accentBorder: string, inactiveBg: string) => {
    const isActive = activeTab === tabName;
    if (isActive) {
      return `px-4 py-1.5 rounded-t-lg text-sm whitespace-nowrap shrink-0 font-semibold bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs transition-colors cursor-pointer border-t-2 ${accentBorder}`;
    }
    return `px-4 py-1.5 rounded-t-lg text-sm whitespace-nowrap shrink-0 transition-colors cursor-pointer border-t-2 ${accentBorder} ${inactiveBg}`;
  };

  return (
    <nav className="app-ribbon flex flex-col bg-slate-100 dark:bg-slate-900 border-b border-slate-300 dark:border-slate-800 select-none relative z-40 transition-all duration-300 print:hidden no-print">
      {/* Tab Headers and Controls */}
      <div className="flex bg-slate-800 dark:bg-slate-950 text-white pt-1 px-2 gap-1 items-end justify-between border-b border-slate-700 dark:border-slate-800/80">
        <div className="flex gap-1 items-end overflow-x-auto min-w-0">
          <button
            type="button"
            onClick={() => {
              setIsBackstageOpen(true);
              setBackstageActiveTab('startseite');
            }}
            className="px-4 py-1.5 rounded-t-lg text-sm whitespace-nowrap shrink-0 bg-indigo-600 hover:bg-indigo-500 active:bg-indigo-700 text-white font-semibold transition-colors flex items-center gap-1.5 shadow-xs cursor-pointer"
            title={t('ribbon_tabs.file_tooltip', 'Datei-Menü & Startseite (DB Studio Backstage)')}
          >
            <span>{t('ribbon.file')}</span>
          </button>

          <button type="button" onClick={() => setActiveTab('home')} className={getTabClass('home')}>
            {t('ribbon_tabs.home', 'Start')}
          </button>

          <button type="button" onClick={() => setActiveTab('create')} className={getTabClass('create')}>
            {t('ribbon.create')}
          </button>

          {isRibbonTabVisibleInProfile('external', workspaceProfile) && (
            <button type="button" onClick={() => setActiveTab('external')} className={getTabClass('external')}>
              {t('ribbon_tabs.external', 'Externe Daten')}
            </button>
          )}

          {isRibbonTabVisibleInProfile('pages', workspaceProfile) && (
            <button type="button" onClick={() => setActiveTab('pages')} className={getTabClass('pages')}>
              {t('ribbon_tabs.pages', 'Pages & SDUI')}
            </button>
          )}

          {isRibbonTabVisibleInProfile('projekte', workspaceProfile) && (
            <button
              type="button"
              onClick={() => setActiveTab('projekte')}
              className={getTabClass('projekte', 'border-emerald-500')}
            >
              {t('ribbon_tabs.projects', 'Projekte')}
            </button>
          )}

          {isRibbonTabVisibleInProfile('security', workspaceProfile) && (
            <button
              type="button"
              onClick={() => setActiveTab('security')}
              className={`${getTabClass('security', 'border-emerald-400')} flex items-center gap-1.5`}
              title={t('ribbon_tabs.security_tooltip', 'Sicherheit, Rollen (RBAC), Active Directory & Audit Trail')}
            >
              <Shield size={13} className="text-emerald-400 shrink-0" />
              <span>{t('ribbon_tabs.security', 'Sicherheit & RBAC')}</span>
            </button>
          )}

          {isRibbonTabVisibleInProfile('deploy', workspaceProfile) && (
            <button
              type="button"
              onClick={() => setActiveTab('deploy')}
              className={getTabClass('deploy', 'border-green-500')}
            >
              {t('ribbon_tabs.deploy', 'Bereitstellung & Generator')}
            </button>
          )}

          {/* Context Tabs for Active Objects & Views */}
          {(currentViewType === 'table_edit' || currentViewType === 'table_create' || currentViewType === 'table_data') && (
            <button
              type="button"
              onClick={() => setActiveTab('table_design')}
              className={getContextTabClass('table_design', 'border-amber-500', 'bg-amber-950/80 text-amber-200 hover:bg-amber-900')}
            >
              {t('ribbon_tabs.table_design', 'Tabellen-Entwurf')}
            </button>
          )}
          {(currentViewType === 'query_designer' || currentViewType === 'query_results') && (
            <button
              type="button"
              onClick={() => setActiveTab('query_design')}
              className={getContextTabClass('query_design', 'border-cyan-500', 'bg-cyan-950/80 text-cyan-200 hover:bg-cyan-900')}
            >
              {t('ribbon_tabs.query_design', 'Abfrage-Entwurf')}
            </button>
          )}
          {(currentViewType === 'form_designer' || currentViewType === 'form_view') && (
            <button
              type="button"
              onClick={() => setActiveTab('form_design')}
              className={getContextTabClass('form_design', 'border-indigo-500', 'bg-indigo-950/80 text-indigo-200 hover:bg-indigo-900')}
            >
              {t('ribbon.form_design')}
            </button>
          )}
          {(currentViewType === 'report_designer' || currentViewType === 'report_view') && (
            <button
              type="button"
              onClick={() => setActiveTab('report_design')}
              className={getContextTabClass('report_design', 'border-purple-500', 'bg-purple-950/80 text-purple-200 hover:bg-purple-900')}
            >
              {t('ribbon.report_design')}
            </button>
          )}
          {currentViewType === 'workflow_designer' && (
            <button
              type="button"
              onClick={() => setActiveTab('workflow_design')}
              className={getContextTabClass('workflow_design', 'border-emerald-500', 'bg-emerald-950/80 text-emerald-200 hover:bg-emerald-900')}
            >
              {t('ribbon_tabs.workflow_design', 'Workflow-Entwurf')}
            </button>
          )}
          {(currentViewType === 'page_designer' || currentViewType === 'page_view') && (
            <button
              type="button"
              onClick={() => setActiveTab('page_design')}
              className={getContextTabClass('page_design', 'border-indigo-400', 'bg-indigo-950/80 text-indigo-200 hover:bg-indigo-900')}
            >
              {t('ribbon_tabs.page_design', 'Page-Entwurf')}
            </button>
          )}
          {currentViewType === 'relationships' && (
            <button
              type="button"
              onClick={() => setActiveTab('er_diagram')}
              className={getContextTabClass('er_diagram', 'border-blue-500', 'bg-blue-950/80 text-blue-200 hover:bg-blue-900')}
            >
              {t('ribbon_tabs.er_diagram', 'Beziehungs-Tools')}
            </button>
          )}
        </div>

        <div className="flex items-center gap-1.5 pb-1 shrink-0">
          <WorkspaceProfileSwitcher />

          <button
            type="button"
            onClick={() => setShowButtonInfoModal(true)}
            className="text-slate-400 hover:text-white px-2 py-1 flex items-center gap-1.5 rounded hover:bg-slate-700/70 dark:hover:bg-slate-800/70 transition-colors text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer"
            title={t('ribbon_tabs.button_info_tooltip', 'Informationen zu allen Schaltflächen öffnen')}
          >
            <HelpCircle size={15} className="text-amber-400 shrink-0" />
            <span className="hidden xl:inline text-slate-300">{t('ribbon_tabs.button_info', 'Schaltflächen-Info')}</span>
          </button>

          <button
            type="button"
            onClick={toggleRibbon}
            className="text-slate-400 hover:text-white px-2 py-1 rounded hover:bg-slate-700/70 dark:hover:bg-slate-800/70 transition-colors cursor-pointer shrink-0"
            title={isOpen ? t('ribbon_tabs.collapse', 'Menüband minimieren') : t('ribbon_tabs.expand', 'Menüband erweitern')}
          >
            {isOpen ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
          </button>
        </div>
      </div>

      {/* Tab Content */}
      {isOpen && (
        <div className="h-28 px-4 flex items-center gap-2 overflow-visible shadow-inner bg-slate-50 dark:bg-slate-900 text-slate-800 dark:text-slate-100 border-b border-slate-200 dark:border-slate-800/80 animate-in fade-in slide-in-from-top-2 duration-200">
          {renderActiveTab()}
        </div>
      )}

      {/* Connection Modal */}
      {showConnectionModal && backendConfig && setBackendConfig && (
        <ConnectionSettingsModal
          dbType={backendConfig.dbType}
          currentConnectionString={backendConfig.dbConnection}
          onSave={(newConn) => setBackendConfig({ ...backendConfig, dbConnection: newConn })}
          onClose={() => setShowConnectionModal(false)}
        />
      )}
    </nav>
  );
};
