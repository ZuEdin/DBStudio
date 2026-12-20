import { Table } from '../../types/index';
import { sanitizeProjectName } from '../../utils/nameUtils';
import { generateBackendCode } from '../../utils/backendGenerators';
import { generateDeploymentScripts } from '../../utils/generators/deploymentGenerator';
import { getSavedMacros } from '../../features/logic/MacroEngine';
import { useBridgeStore } from '../../stores/useBridgeStore';
import { getApiUrl } from '../../stores/useConfigStore';
import { getAuthHeaders } from '../../stores/useAuthStore';

export interface GeneralActionContext {
  action: string;
  payload?: any;
  currentView: any;
  activeObject: any;
  store: any;
  ui: any;
  handleSetView: (view: any) => void;
  handleSave: () => Promise<any>;
}

export const handleGeneralRibbonActions = async (ctx: GeneralActionContext): Promise<boolean> => {
  const { action, payload, activeObject, store, ui, handleSetView, handleSave } = ctx;

  switch (action) {
    case 'relationships': handleSetView({ type: 'relationships' }); return true;
    case 'dbstudio_backend': handleSetView({ type: 'dbstudio_backend' }); return true;
    case 'roadmap_view': handleSetView({ type: 'roadmap_view' }); return true;
    case 'project_dashboard': handleSetView({ type: 'project_management', panel: 'dashboard' }); return true;
    case 'project_requirements': handleSetView({ type: 'project_management', panel: 'requirements' }); return true;
    case 'project_vmodel': handleSetView({ type: 'project_management', panel: 'vmodel' }); return true;
    case 'project_dotnet': handleSetView({ type: 'project_management', panel: 'dotnet' }); return true;
    case 'project_sqlite': handleSetView({ type: 'project_management', panel: 'sqlite' }); return true;
    case 'project_rebuild': handleSetView({ type: 'project_management', panel: 'rebuild' }); return true;
    case 'version_control': handleSetView({ type: 'version_control' }); return true;
    case 'create_custom_component': handleSetView({ type: 'custom_component_designer' }); return true;
    case 'manage_custom_components': handleSetView({ type: 'custom_components_manager' }); return true;
    case 'api_import': handleSetView({ type: 'api_import' }); return true;
    case 'live_sync': handleSetView({ type: 'live_sync' }); return true;
    case 'sharepoint_import': ui.setShowSharePointWizard(true); return true;
    case 'import_excel': ui.setShowExcelWizard(true); return true;

    case 'import_access':
    case 'import_access_mdb':
    case 'open_access_mdb':
    case 'access_wasm_migration':
      ui.setShowAccessMdbModal(true);
      return true;

    case 'open_ast_sync':
    case 'open_roundtrip_sync':
    case 'code_reverse_sync':
      ui.setShowAstCodeSyncModal(true);
      return true;

    case 'import_schema': ui.setShowSchemaWizard(true); return true;
    case 'generate_dummy': ui.setShowDummyDataWizard(true); return true;

    case 'export_excel': {
      const activeTable = activeObject && 'fields' in activeObject ? (activeObject as Table).id : null;
      ui.setExcelExportTableId(activeTable);
      ui.setShowExcelExportModal(true);
      return true;
    }

    case 'export_access':
    case 'export_sql':
    case 'load_backup':
      handleSetView({ type: 'api_import' });
      return true;

    case 'save':
      await handleSave();
      return true;

    case 'electron_settings': ui.setShowElectronSettings(true); return true;

    case 'security_manager':
      ui.setSecurityManagerTab('matrix');
      ui.setShowSecurityManager(true);
      return true;

    case 'open_security_auth':
    case 'open_security_ad':
      ui.setSecurityManagerTab('auth');
      ui.setShowSecurityManager(true);
      return true;

    case 'open_security_matrix':
    case 'open_security_group_perms':
      ui.setSecurityManagerTab('matrix');
      ui.setShowSecurityManager(true);
      return true;

    case 'open_security_roles':
    case 'open_security_init':
      ui.setSecurityManagerTab('roles');
      ui.setShowSecurityManager(true);
      return true;

    case 'open_security_scripts':
      ui.setSecurityManagerTab('script_generator');
      ui.setShowSecurityManager(true);
      return true;

    case 'audit_trail': handleSetView({ type: 'audit_trail' }); return true;
    case 'navigation_designer': handleSetView({ type: 'navigation_designer' }); return true;
    case 'logic_designer': handleSetView({ type: 'logic_designer' }); return true;
    case 'api_routing_designer': handleSetView({ type: 'api_routing_designer' }); return true;
    case 'lifecycle_designer': handleSetView({ type: 'lifecycle_designer' }); return true;
    case 'multi_tenancy_wizard': handleSetView({ type: 'multi_tenancy_wizard' }); return true;
    case 'data_seeder_view': handleSetView({ type: 'data_seeder_view' }); return true;
    case 'open_app_info': handleSetView({ type: 'app_info' }); return true;
    case 'theme_designer':
    case 'open_whitelabel': ui.setShowWhitelabelModal(true); return true;
    case 'open_whitelabel_doc': ui.setShowWhitelabelDocModal(true); return true;
    case 'open_client_approval': ui.setShowClientApprovalModal(true); return true;
    case 'open_openapi_exporter': ui.setShowOpenApiExporterModal(true); return true;
    case 'open_csv_migration': ui.setShowCsvMigrationModal(true); return true;
    case 'open_project_merger': ui.setShowProjectMergeModal(true); return true;
    case 'open_dach_template_hub':
    case 'open_template_hub': ui.setShowDachTemplateHubModal(true); return true;
    case 'import_smart_multiformat':
    case 'open_multiformat_import': ui.setShowMultiFormatImportModal(true); return true;

    case 'open_ai_copilot':
    case 'ai_copilot': {
      if (payload === 'query') {
        ui.setAiCopilotTab('query');
      } else if (payload === 'optimizer') {
        ui.setAiCopilotTab('optimizer');
      } else {
        ui.setAiCopilotTab('schema');
      }
      ui.setShowAiCopilotModal(true);
      return true;
    }

    case 'open_integrations': ui.setShowIntegrationsModal(true); return true;
    case 'open_envs': ui.setShowEnvModal(true); return true;
    case 'open_migrations': ui.setShowMigrationModal(true); return true;
    case 'open_schema_diff': ui.setShowSchemaDiffModal(true); return true;
    case 'open_openapi_mock':
    case 'open_swagger': ui.setShowOpenApiModal(true); return true;
    case 'open_security_rls':
    case 'open_rls': ui.setShowSecurityRlsModal(true); return true;
    case 'open_audit_trail':
    case 'open_audit': ui.setShowAuditTrailModal(true); return true;
    case 'open_deployment_modal': ui.setShowDeploymentModal(true); return true;
    case 'open_docker_deployer':
    case 'open_docker_compose':
    case 'docker_compose_deployer': ui.setShowDockerDeployerModal(true); return true;
    case 'open_cicd_pipeline':
    case 'open_github_actions':
    case 'open_gitlab_ci':
    case 'open_cicd': ui.setShowCicdPipelineModal(true); return true;
    case 'open_automation_modal':
    case 'open_n8n_export':
    case 'open_zapier_export':
    case 'export_n8n':
    case 'export_zapier':
    case 'open_nocode_automation': ui.setShowAutomationModal(true); return true;
    case 'open_webhook_hub':
    case 'open_inbound_webhooks':
    case 'open_webhook_simulator':
    case 'webhook_ingestion': ui.setShowWebhookHubModal(true); return true;
    case 'open_offline_sync': ui.setShowOfflineSyncModal(true); return true;
    case 'open_sync_matrix':
    case 'open_hybrid_replication':
    case 'multi_db_sync': ui.setShowSyncMatrixModal(true); return true;
    case 'open_construction_offline': ui.setShowConstructionOfflineModal(true); return true;
    case 'open_gaeb_interfaces':
    case 'open_gaeb':
    case 'open_datanorm':
    case 'open_zugferd': ui.setShowIndustryInterfacesModal(true); return true;
    case 'open_wordpress_generator':
    case 'wordpress_generator':
    case 'open_wordpress': ui.setShowWordPressModal(true); return true;
    case 'open_nextcloud_generator':
    case 'nextcloud_generator':
    case 'open_nextcloud': ui.setShowNextcloudModal(true); return true;
    case 'open_efcore_generator':
    case 'efcore_generator': ui.setShowEfCoreModal(true); return true;
    case 'open_desktop_packaging':
    case 'desktop_packaging': ui.setShowDesktopPackagingModal(true); return true;

    case 'open_bridge_runner':
      useBridgeStore.getState().setRunnerModalOpen(true);
      return true;

    case 'open_bridge_options':
      ui.setIsBackstageOpen(true);
      ui.setBackstageActiveTab('optionen');
      return true;

    case 'deploy_to_bridge': {
      const bridgeStore = useBridgeStore.getState();
      const isOnline = await bridgeStore.checkHealth();

      if (!isOnline) {
        ui.addToast('Lokale Bridge ist nicht aktiv (Port 5050). Bitte starten Sie die Bridge auf Ihrem PC.', 'warning');
        bridgeStore.addLog({
          type: 'stderr',
          timestamp: new Date().toISOString(),
          service: 'Bridge',
          message: `⚠️ Lokale Bridge (${bridgeStore.config.host}:${bridgeStore.config.port}) ist nicht erreichbar. Bitte starten Sie die Bridge lokal auf Ihrem PC.`
        });
        bridgeStore.setRunnerModalOpen(true);
        return true;
      }

      ui.addToast('Generiere Anwendungscode und übertrage an lokale Bridge...', 'info');

      try {
        const macros = getSavedMacros();
        const cleanProjectName = sanitizeProjectName(store.projectName || 'MyProject');
        let files = generateBackendCode(
          store.tables,
          store.relationships,
          store.queries,
          store.backendConfig,
          store.forms,
          store.reports,
          store.pages,
          store.customComponents,
          macros
        );

        if (store.backendConfig.deploymentConfig) {
          const deployFiles = generateDeploymentScripts(
            store.backendConfig,
            `Backend/${cleanProjectName}`,
            store.tables,
            store.relationships,
            store.queries
          );
          files = [...files, ...deployFiles];
        }

        const deployPayload = {
          projectId: sanitizeProjectName(store.projectId || store.projectName || 'my-project'),
          projectName: store.projectName || 'MyProject',
          stack: {
            backendType: store.backendConfig.language || 'dotnet',
            frontendType: store.backendConfig.frontendFramework || 'react',
            databaseType: store.backendConfig.dbType || 'SQLite'
          },
          ports: {
            backendPort: store.backendConfig.port || 5000,
            frontendPort: store.backendConfig.frontendPort || 3000
          },
          options: {
            useSharedDependencies: bridgeStore.config.useSharedDependencies !== false,
            autoInstall: bridgeStore.config.autoInstall,
            autoMigrateDb: bridgeStore.config.autoMigrateDb,
            autoRun: bridgeStore.config.autoRun
          },
          files: files.map((f) => ({ path: f.path, content: f.content }))
        };

        await bridgeStore.deployProject(deployPayload);
        ui.addToast('Projekt erfolgreich an die lokale Bridge übertragen!', 'success');
      } catch (err: any) {
        ui.addToast(`Fehler bei der Bereitstellung: ${err.message}`, 'error');
        bridgeStore.addLog({
          type: 'stderr',
          timestamp: new Date().toISOString(),
          service: 'GeneratorError',
          message: `Generierungsfehler: ${err.message}`
        });
      }
      return true;
    }

    case 'project_backup': {
      const project = {
        id: store.projectId,
        name: store.projectName,
        lastModified: Date.now(),
        data: {
          tables: store.tables,
          relationships: store.relationships,
          queries: store.queries,
          forms: store.forms,
          reports: store.reports,
          pages: store.pages,
          charts: store.charts,
          workflows: store.workflows,
          layout: store.layout,
          tableGroups: store.tableGroups,
          tickets: store.tickets,
          chats: store.chats,
          backendConfig: store.backendConfig
        }
      };
      const dataStr = JSON.stringify(project, null, 2);
      const now = new Date();
      const dateStr = `${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, '0')}${String(now.getDate()).padStart(2, '0')}`;
      const timeStr = `${String(now.getHours()).padStart(2, '0')}${String(now.getMinutes()).padStart(2, '0')}${String(now.getSeconds()).padStart(2, '0')}`;
      const filename = `${sanitizeProjectName(store.projectName || 'DBStudioPro')}_Backup_${dateStr}_${timeStr}.dbsp`;

      try {
        const blob = new Blob([dataStr], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        document.body.appendChild(a);
        a.style.display = 'none';
        a.href = url;
        a.download = filename;
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);

        try {
          void navigator.clipboard.writeText(dataStr);
          ui.addToast('Backup wurde heruntergeladen und zur Sicherheit auch in Ihre Zwischenablage kopiert!', 'success');
        } catch {
          ui.addToast('Backup heruntergeladen!', 'success');
        }
      } catch {
        try {
          const res = await fetch(getApiUrl('/api/backup/download'), {
            method: 'POST',
            headers: getAuthHeaders({ 'Content-Type': 'application/json' }),
            body: JSON.stringify({ filename, content: dataStr })
          });
          if (!res.ok) throw new Error(`HTTP ${res.status}`);
          const blob = await res.blob();
          const url = URL.createObjectURL(blob);
          const a = document.createElement('a');
          a.href = url;
          a.download = filename;
          document.body.appendChild(a);
          a.click();
          document.body.removeChild(a);
          URL.revokeObjectURL(url);
        } catch {
          try {
            void navigator.clipboard.writeText(dataStr);
            ui.showMessage('Download fehlgeschlagen', 'Ihr Backup-Inhalt wurde zur Sicherheit in Ihre Zwischenablage kopiert.', 'warning');
          } catch {
            ui.showMessage('Fehler beim Sichern', 'Das Backup konnte nicht heruntergeladen werden.', 'error');
          }
        }
      }
      return true;
    }

    default:
      return false;
  }
};
