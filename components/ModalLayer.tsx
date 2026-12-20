
import React, { Suspense } from 'react';
import { useShallow } from 'zustand/react/shallow';
import { SaveChangesModal } from './modals/SaveChangesModal';
import { ItemContextMenu } from './ItemContextMenu';
import { InputModal } from './modals/InputModal';
import { ConfirmationModal } from './modals/ConfirmationModal';
import { MessageModal } from './modals/MessageModal';
import { LazyFallback } from './common/LazyFallback';
import {
  ReportWizardModal,
  FormWizardModal,
  ElectronSettingsModal,
  SecurityManagerModal,
  DeploymentModal,
  WhitelabelModal,
  EnvironmentManagerModal,
  MigrationManagerModal,
  IntegrationsModal,
  OfflineSyncGeneratorModal,
  DuplicateWizard,
  InconsistencyWizard,
  AppendQueryWizard,
  DeleteQueryWizard,
  UpdateQueryWizard,
  MakeTableWizard,
  ExcelImportWizard,
  AccessImportWizard,
  DummyDataWizard,
  SharePointImportWizard,
  SchemaImportWizard,
  ButtonInfoModal,
  TableTemplateManagerModal,
  AiSchemaQueryCopilotModal,
  SchemaDiffModal,
  OpenApiMockServerModal,
  SecurityRlsModal,
  AuditTrailModal,
  WordPressGeneratorModal,
  FullStackCodeGenModal,
  NextcloudGeneratorModal,
  OfflineSyncDashboardModal,
  IndustryInterfacesModal,
  SqliteWasmStudioModal,
  LocalOllamaCopilotModal,
  PluginGeneratorModal,
  BaaSExportModal,
  CollaborativeP2PModal,
  MobileWrapperExportModal,
  SyncMatrixModal,
  DockerCloudDeployerModal,
  ExcelExportModal,
  AutomationExportModal,
  WebhookIngestionModal,
  CicdPipelineModal,
  AccessMdbMigrationModal,
  AstCodeSyncModal,
  EfCoreExportModal,
  DesktopPackageModal,
  WhitelabelDocGeneratorModal,
  ClientApprovalPreviewModal,
  OpenApiPostmanExportModal,
  CsvMigrationWizardModal,
  ProjectMergeModal,
  DachTemplateHubModal,
  MultiFormatSmartImportWizard,
  BridgeRunnerModal,
  CodeGenDisclaimerModal
} from './modals/lazyModals';
import { createTableFromTemplate } from '../services/tableTemplateService';
import { useProjectStore } from '../stores/useProjectStore';
import { useBridgeStore } from '../stores/useBridgeStore';
import { useUIStore } from '../stores/useUIStore';
import { useDisclaimerStore } from '../stores/useDisclaimerStore';
import { DbType } from '../types/index';

interface ModalLayerProps {
  onCloseSavePrompt: (action: 'yes' | 'no' | 'cancel') => void;
  onContextMenuAction: (action: any) => void;
  onSaveWizardQuery: (query: any) => void;
  onExecuteAppend: (source: any, target: any, map: any) => void;
  onExecuteDelete: (table: any, criteria: any) => void;
  onSaveElectronSettings: (settings: any) => void;
  onSetView?: (view: any) => void;
}

export const ModalLayer: React.FC<ModalLayerProps> = (props) => {
  const store = useProjectStore(
    useShallow((s) => ({
      projectName: s.projectName,
      tables: s.tables,
      queries: s.queries,
      reports: s.reports,
      forms: s.forms,
      relationships: s.relationships,
      backendConfig: s.backendConfig,
      lastSnapshot: s.lastSnapshot,
      setBackendConfig: s.setBackendConfig,
      setTables: s.setTables,
      addTable: s.addTable,
      updateTable: s.updateTable,
      setQueries: s.setQueries,
      setReports: s.setReports,
      setForms: s.setForms,
      setRelationships: s.setRelationships,
      snapshot: s.snapshot
    }))
  );

  const ui = useUIStore(
    useShallow((s) => ({
      currentView: s.currentView,
      savePrompt: s.savePrompt,
      activeObject: s.activeObject,
      setActiveObject: s.setActiveObject,
      setIsDirty: s.setIsDirty,
      itemContextMenu: s.itemContextMenu,
      setItemContextMenu: s.setItemContextMenu,
      nameInput: s.nameInput,
      showReportWizard: s.showReportWizard,
      setShowReportWizard: s.setShowReportWizard,
      showFormWizard: s.showFormWizard,
      setShowFormWizard: s.setShowFormWizard,
      showSecurityManager: s.showSecurityManager,
      setShowSecurityManager: s.setShowSecurityManager,
      securityManagerTab: s.securityManagerTab,
      setSecurityManagerTab: s.setSecurityManagerTab,
      activeWizard: s.activeWizard,
      setActiveWizard: s.setActiveWizard,
      confirmationModal: s.confirmationModal,
      setConfirmationModal: s.setConfirmationModal,
      showElectronSettings: s.showElectronSettings,
      setShowElectronSettings: s.setShowElectronSettings,
      showDeploymentModal: s.showDeploymentModal,
      setShowDeploymentModal: s.setShowDeploymentModal,
      setFormActionTrigger: s.setFormActionTrigger,
      showWhitelabelModal: s.showWhitelabelModal,
      setShowWhitelabelModal: s.setShowWhitelabelModal,
      showEnvModal: s.showEnvModal,
      setShowEnvModal: s.setShowEnvModal,
      showMigrationModal: s.showMigrationModal,
      setShowMigrationModal: s.setShowMigrationModal,
      showIntegrationsModal: s.showIntegrationsModal,
      setShowIntegrationsModal: s.setShowIntegrationsModal,
      showExcelWizard: s.showExcelWizard,
      setShowExcelWizard: s.setShowExcelWizard,
      showOfflineSyncModal: s.showOfflineSyncModal,
      setShowOfflineSyncModal: s.setShowOfflineSyncModal,
      showAccessWizard: s.showAccessWizard,
      setShowAccessWizard: s.setShowAccessWizard,
      showDummyDataWizard: s.showDummyDataWizard,
      setShowDummyDataWizard: s.setShowDummyDataWizard,
      showSharePointWizard: s.showSharePointWizard,
      setShowSharePointWizard: s.setShowSharePointWizard,
      showSchemaWizard: s.showSchemaWizard,
      setShowSchemaWizard: s.setShowSchemaWizard,
      showButtonInfoModal: s.showButtonInfoModal,
      setShowButtonInfoModal: s.setShowButtonInfoModal,
      showTableTemplateManager: s.showTableTemplateManager,
      setShowTableTemplateManager: s.setShowTableTemplateManager,
      saveTableAsTemplateModal: s.saveTableAsTemplateModal,
      setSaveTableAsTemplateModal: s.setSaveTableAsTemplateModal,
      showAiCopilotModal: s.showAiCopilotModal,
      setShowAiCopilotModal: s.setShowAiCopilotModal,
      aiCopilotTab: s.aiCopilotTab,
      showSchemaDiffModal: s.showSchemaDiffModal,
      setShowSchemaDiffModal: s.setShowSchemaDiffModal,
      showOpenApiModal: s.showOpenApiModal,
      setShowOpenApiModal: s.setShowOpenApiModal,
      showSecurityRlsModal: s.showSecurityRlsModal,
      setShowSecurityRlsModal: s.setShowSecurityRlsModal,
      showAuditTrailModal: s.showAuditTrailModal,
      setShowAuditTrailModal: s.setShowAuditTrailModal,
      showWordPressModal: s.showWordPressModal,
      setShowWordPressModal: s.setShowWordPressModal,
      showFullStackCodeGenModal: s.showFullStackCodeGenModal,
      setShowFullStackCodeGenModal: s.setShowFullStackCodeGenModal,
      showNextcloudModal: s.showNextcloudModal,
      setShowNextcloudModal: s.setShowNextcloudModal,
      showConstructionOfflineModal: s.showConstructionOfflineModal,
      setShowConstructionOfflineModal: s.setShowConstructionOfflineModal,
      showIndustryInterfacesModal: s.showIndustryInterfacesModal,
      setShowIndustryInterfacesModal: s.setShowIndustryInterfacesModal,
      showSqliteWasmModal: s.showSqliteWasmModal,
      setShowSqliteWasmModal: s.setShowSqliteWasmModal,
      pendingSqliteFile: s.pendingSqliteFile,
      setPendingSqliteFile: s.setPendingSqliteFile,
      showOllamaModal: s.showOllamaModal,
      setShowOllamaModal: s.setShowOllamaModal,
      showPluginGeneratorModal: s.showPluginGeneratorModal,
      setShowPluginGeneratorModal: s.setShowPluginGeneratorModal,
      showBaaSExportModal: s.showBaaSExportModal,
      setShowBaaSExportModal: s.setShowBaaSExportModal,
      showCollaborativeP2PModal: s.showCollaborativeP2PModal,
      setShowCollaborativeP2PModal: s.setShowCollaborativeP2PModal,
      showMobileWrapperModal: s.showMobileWrapperModal,
      setShowMobileWrapperModal: s.setShowMobileWrapperModal,
      showSyncMatrixModal: s.showSyncMatrixModal,
      setShowSyncMatrixModal: s.setShowSyncMatrixModal,
      showDockerDeployerModal: s.showDockerDeployerModal,
      setShowDockerDeployerModal: s.setShowDockerDeployerModal,
      showExcelExportModal: s.showExcelExportModal,
      setShowExcelExportModal: s.setShowExcelExportModal,
      excelExportTableId: s.excelExportTableId,
      setExcelExportTableId: s.setExcelExportTableId,
      showAutomationModal: s.showAutomationModal,
      setShowAutomationModal: s.setShowAutomationModal,
      showWebhookHubModal: s.showWebhookHubModal,
      setShowWebhookHubModal: s.setShowWebhookHubModal,
      showCicdPipelineModal: s.showCicdPipelineModal,
      setShowCicdPipelineModal: s.setShowCicdPipelineModal,
      showAccessMdbModal: s.showAccessMdbModal,
      setShowAccessMdbModal: s.setShowAccessMdbModal,
      pendingAccessFile: s.pendingAccessFile,
      setPendingAccessFile: s.setPendingAccessFile,
      showAstCodeSyncModal: s.showAstCodeSyncModal,
      setShowAstCodeSyncModal: s.setShowAstCodeSyncModal,
      showEfCoreModal: s.showEfCoreModal,
      setShowEfCoreModal: s.setShowEfCoreModal,
      showDesktopPackagingModal: s.showDesktopPackagingModal,
      setShowDesktopPackagingModal: s.setShowDesktopPackagingModal,
      showWhitelabelDocModal: s.showWhitelabelDocModal,
      setShowWhitelabelDocModal: s.setShowWhitelabelDocModal,
      showClientApprovalModal: s.showClientApprovalModal,
      setShowClientApprovalModal: s.setShowClientApprovalModal,
      showOpenApiExporterModal: s.showOpenApiExporterModal,
      setShowOpenApiExporterModal: s.setShowOpenApiExporterModal,
      showCsvMigrationModal: s.showCsvMigrationModal,
      setShowCsvMigrationModal: s.setShowCsvMigrationModal,
      showProjectMergeModal: s.showProjectMergeModal,
      setShowProjectMergeModal: s.setShowProjectMergeModal,
      showDachTemplateHubModal: s.showDachTemplateHubModal,
      setShowDachTemplateHubModal: s.setShowDachTemplateHubModal,
      showMultiFormatImportModal: s.showMultiFormatImportModal,
      setShowMultiFormatImportModal: s.setShowMultiFormatImportModal,
      multiFormatImportTableId: s.multiFormatImportTableId,
      setMultiFormatImportTableId: s.setMultiFormatImportTableId,
      messageModal: s.messageModal,
      closeMessage: s.closeMessage,
      showMessage: s.showMessage,
      setCurrentView: s.setCurrentView,
      addToast: s.addToast,
      setIsBackstageOpen: s.setIsBackstageOpen,
      setBackstageActiveTab: s.setBackstageActiveTab
    }))
  );

  const { isRunnerModalOpen, setRunnerModalOpen } = useBridgeStore(
    useShallow((s) => ({
      isRunnerModalOpen: s.isRunnerModalOpen,
      setRunnerModalOpen: s.setRunnerModalOpen
    }))
  );
  const isDisclaimerModalOpen = useDisclaimerStore((s) => s.isModalOpen);

  const { 
    tables, queries, reports, forms, relationships, backendConfig, setBackendConfig,
    addTable, updateTable, setQueries, setReports, setForms, snapshot, lastSnapshot
  } = store;

  const { 
    savePrompt, activeObject, itemContextMenu, setItemContextMenu, nameInput,
    showReportWizard, setShowReportWizard, showFormWizard, setShowFormWizard,
    showSecurityManager, setShowSecurityManager, activeWizard, setActiveWizard,
    confirmationModal, setConfirmationModal, showElectronSettings, setShowElectronSettings,
    showDeploymentModal, setShowDeploymentModal, showWhitelabelModal, setShowWhitelabelModal,
    showEnvModal, setShowEnvModal, showMigrationModal, setShowMigrationModal,
    showIntegrationsModal, setShowIntegrationsModal, showExcelWizard, setShowExcelWizard,
    showOfflineSyncModal, setShowOfflineSyncModal,
    showAccessWizard, setShowAccessWizard, showDummyDataWizard, setShowDummyDataWizard,
    showSharePointWizard, setShowSharePointWizard, showSchemaWizard, setShowSchemaWizard,
    showButtonInfoModal, setShowButtonInfoModal,
    showTableTemplateManager, setShowTableTemplateManager,
    saveTableAsTemplateModal, setSaveTableAsTemplateModal,
    messageModal, closeMessage: onCloseMessage, setCurrentView, addToast
  } = ui;

  const { onCloseSavePrompt, onContextMenuAction, onSaveWizardQuery, onExecuteAppend, onExecuteDelete, onSaveElectronSettings, onSetView } = props;

  return (
    <>
      {savePrompt.show && (
        <SaveChangesModal 
          objectType={
            activeObject && 'fields' in activeObject ? 'Tabelle' : 
            activeObject && 'nodes' in activeObject && 'columns' in activeObject ? 'Abfrage' : 
            activeObject && 'layout' in activeObject ? 'Formular' :
            activeObject && 'summaries' in activeObject ? 'Bericht' :
            activeObject && 'config' in activeObject ? 'Diagramm' :
            activeObject && 'nodes' in activeObject ? 'Workflow' : 'Objekt'
          }
          objectName={activeObject?.name || 'Unbenannt'}
          onYes={() => onCloseSavePrompt('yes')}
          onNo={() => onCloseSavePrompt('no')}
          onCancel={() => onCloseSavePrompt('cancel')}
        />
      )}
      
      {itemContextMenu && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setItemContextMenu(null)}></div>
          <ItemContextMenu 
            x={itemContextMenu.x} 
            y={itemContextMenu.y} 
            itemType={itemContextMenu.type as any}
            onAction={onContextMenuAction}
          />
        </>
      )}

      {nameInput && (
        <InputModal 
          title={nameInput.title}
          label={nameInput.label}
          initialValue={nameInput.initialValue}
          onConfirm={nameInput.onConfirm}
          onCancel={nameInput.onCancel}
        />
      )}

      <Suspense fallback={<LazyFallback variant="modal" label="Dialog wird geladen..." />}>
      {showReportWizard && (
        <ReportWizardModal 
          tables={tables} 
          queries={queries} 
          onSave={(r) => { setReports([...reports, r]); setShowReportWizard(false); (onSetView || setCurrentView)({ type: 'report_designer', reportId: r.id }); }}
          onClose={() => setShowReportWizard(false)} 
        />
      )}
      
      {showFormWizard && (
        <FormWizardModal
          tables={tables}
          queries={queries}
          onSave={(f) => { setForms([...forms, f]); setShowFormWizard(false); (onSetView || setCurrentView)({ type: 'form_designer', formId: f.id }); }}
          onClose={() => setShowFormWizard(false)}
        />
      )}

      {showExcelWizard && (
          <ExcelImportWizard 
            tables={tables}
            onSave={(table, newRelations) => {
              addTable(table);
              if (newRelations && newRelations.length > 0) {
                store.setRelationships([...store.relationships, ...newRelations]);
                addToast(`${newRelations.length} SVERWEIS-Beziehung(en) automatisch erstellt!`, "success");
              } else {
                addToast("Tabelle erfolgreich importiert!", "success");
              }
            }} 
            onClose={() => setShowExcelWizard(false)} 
          />
      )}

      {showAccessWizard && (
          <AccessImportWizard 
            onSave={addTable} 
            onClose={() => setShowAccessWizard(false)} 
          />
      )}

      {showDummyDataWizard && (
          <DummyDataWizard 
            tables={tables}
            onGenerate={updateTable}
            onClose={() => setShowDummyDataWizard(false)}
          />
      )}

      {showSharePointWizard && (
          <SharePointImportWizard 
            onSave={addTable} 
            onClose={() => setShowSharePointWizard(false)}
            backendConfig={backendConfig}
            onUpdateConfig={setBackendConfig}
          />
      )}

      {showSchemaWizard && (
          <SchemaImportWizard
            onSave={addTable}
            onClose={() => setShowSchemaWizard(false)}
            onAddToast={addToast}
          />
      )}

      {showSecurityManager && (
          <SecurityManagerModal 
            tables={tables}
            queries={queries}
            forms={forms}
            reports={reports}
            onUpdateTable={updateTable}
            onCreateTable={addTable}
            onClose={() => setShowSecurityManager(false)}
            backendConfig={backendConfig}
            onUpdateBackendConfig={setBackendConfig}
            initialTab={ui.securityManagerTab}
            onTabChange={ui.setSecurityManagerTab}
          />
      )}

      {showElectronSettings && (
          <ElectronSettingsModal
            settings={backendConfig.electronSettings || { includeBackend: true, bundleFrontend: true }}
            onSave={onSaveElectronSettings}
            onClose={() => setShowElectronSettings(false)}
          />
      )}

      {showDeploymentModal && (
          <DeploymentModal
            config={backendConfig.deploymentConfig}
            onSave={(c) => setBackendConfig({...backendConfig, deploymentConfig: c})}
            onClose={() => setShowDeploymentModal(false)}
            onDeploy={() => { setShowDeploymentModal(false); ui.setFormActionTrigger({action:'backend_generate', timestamp: Date.now()}); }}
          />
      )}

      {showWhitelabelModal && (
          <WhitelabelModal
            whitelabel={backendConfig?.whitelabel}
            multiTenancy={backendConfig?.multiTenancy}
            licensing={backendConfig?.licensing}
            onSave={(w, m, l) => setBackendConfig({...backendConfig, whitelabel: w, multiTenancy: m, licensing: l})}
            onClose={() => setShowWhitelabelModal(false)}
          />
      )}

      {showEnvModal && (
          <EnvironmentManagerModal
            initialEnvs={backendConfig?.environments}
            dbType={backendConfig?.dbType || DbType.SQL}
            onSave={(e) => setBackendConfig({...backendConfig, environments: e})}
            onClose={() => setShowEnvModal(false)}
          />
      )}

      {showMigrationModal && (
          <MigrationManagerModal
            currentTables={tables}
            lastSnapshot={lastSnapshot}
            dbType={backendConfig?.dbType || DbType.SQL}
            onSnapshot={snapshot}
            onClose={() => setShowMigrationModal(false)}
          />
      )}

      {showIntegrationsModal && (
          <IntegrationsModal
            config={backendConfig?.integrations}
            onSave={(c) => setBackendConfig({...backendConfig, integrations: c})}
            onClose={() => setShowIntegrationsModal(false)}
          />
      )}

      {showOfflineSyncModal && (
        <OfflineSyncGeneratorModal
          tables={tables}
          backendConfig={backendConfig}
          onUpdateTables={(newTables) => {
            newTables.forEach(t => updateTable(t));
          }}
          onSaveConfig={(newConfig) => setBackendConfig(newConfig)}
          onClose={() => setShowOfflineSyncModal(false)}
          showMessage={(title, msg, typ) => ui.showMessage(title, msg, typ)}
          addToast={addToast}
        />
      )}

      {/* Query Wizards */}
      {activeWizard === 'duplicate' && <DuplicateWizard tables={tables} onSave={onSaveWizardQuery} onClose={() => setActiveWizard(null)} />}
      {activeWizard === 'inconsistency' && <InconsistencyWizard tables={tables} onSave={onSaveWizardQuery} onClose={() => setActiveWizard(null)} />}
      {activeWizard === 'append' && <AppendQueryWizard tables={tables} onExecute={onExecuteAppend} onSave={onSaveWizardQuery} onClose={() => setActiveWizard(null)} />}
      {activeWizard === 'delete' && <DeleteQueryWizard tables={tables} onExecute={onExecuteDelete} onSave={onSaveWizardQuery} onClose={() => setActiveWizard(null)} />}
      {activeWizard === 'update' && (
        <UpdateQueryWizard 
          tables={tables} 
          onSave={onSaveWizardQuery}
          onClose={() => setActiveWizard(null)} 
        />
      )}
      {(activeWizard === 'maketable' || activeWizard === 'make_table') && (
        <MakeTableWizard 
          tables={tables} 
          queries={queries} 
          initialSourceId={
            ui.currentView.type === 'query_designer' || ui.currentView.type === 'query_results'
              ? (ui.currentView as any).queryId
              : (ui.currentView.type === 'table_data' || ui.currentView.type === 'table_edit'
                  ? (ui.currentView as any).tableId
                  : undefined)
          }
          initialSourceType={
            ui.currentView.type === 'query_designer' || ui.currentView.type === 'query_results'
              ? 'query'
              : (ui.currentView.type === 'table_data' || ui.currentView.type === 'table_edit'
                  ? 'table'
                  : undefined)
          }
          onClose={() => setActiveWizard(null)} 
        />
      )}

      {confirmationModal && (
        <ConfirmationModal 
          title={confirmationModal.title}
          message={confirmationModal.message}
          confirmText={confirmationModal.confirmText}
          cancelText={confirmationModal.cancelText}
          alternateText={confirmationModal.alternateText}
          confirmClass={confirmationModal.confirmClass}
          onConfirm={() => {
            confirmationModal.onConfirm();
            setConfirmationModal(null);
          }}
          onCancel={() => {
            if (confirmationModal.onCancel) confirmationModal.onCancel();
            setConfirmationModal(null);
          }}
          onAlternate={confirmationModal.onAlternate ? () => {
            confirmationModal.onAlternate?.();
            setConfirmationModal(null);
          } : undefined}
        />
      )}

      {showButtonInfoModal && (
        <ButtonInfoModal 
          isOpen={showButtonInfoModal}
          onClose={() => setShowButtonInfoModal(false)}
          onExecuteAction={(actionKey) => {
            if (props.onContextMenuAction) {
              props.onContextMenuAction(actionKey);
            }
          }}
        />
      )}

      {showTableTemplateManager && (
        <TableTemplateManagerModal 
          isOpen={showTableTemplateManager}
          onClose={() => {
            setShowTableTemplateManager(false);
            setSaveTableAsTemplateModal(null);
          }}
          existingTables={tables}
          initialTableToSave={saveTableAsTemplateModal?.table}
          onSelectTemplate={(template, withSampleData) => {
            const newTable = createTableFromTemplate(template, tables, withSampleData);
            addTable(newTable);
            ui.setActiveObject(newTable);
            if (onSetView) {
              onSetView({ type: 'table_data', tableId: newTable.id });
            } else {
              setCurrentView({ type: 'table_data', tableId: newTable.id });
            }
            ui.setIsDirty(true);
            addToast(`Tabelle "${newTable.name}" aus Vorlage "${template.name}" erfolgreich erstellt.`, 'success');
          }}
        />
      )}

      {ui.showAiCopilotModal && (
        <AiSchemaQueryCopilotModal 
          onClose={() => ui.setShowAiCopilotModal(false)}
          initialTab={ui.aiCopilotTab}
          onSetView={onSetView || ((v) => setCurrentView(v))}
        />
      )}

      {ui.showSchemaDiffModal && (
        <SchemaDiffModal 
          currentTables={tables}
          lastSnapshot={lastSnapshot}
          dbType={backendConfig?.dbType || DbType.SQL}
          onSnapshot={snapshot}
          onClose={() => ui.setShowSchemaDiffModal(false)}
        />
      )}

      {ui.showOpenApiModal && (
        <OpenApiMockServerModal 
          tables={tables}
          updateTable={updateTable}
          onClose={() => ui.setShowOpenApiModal(false)}
        />
      )}

      {ui.showSecurityRlsModal && (
        <SecurityRlsModal 
          tables={tables}
          existingConfig={(backendConfig as any)?.securityRls}
          onSaveConfig={(cfg) => {
            setBackendConfig({
              ...backendConfig,
              securityRls: cfg
            } as any);
            ui.addToast("RLS-Sicherheitsregeln erfolgreich im Projekt gespeichert.", "success");
          }}
          onClose={() => ui.setShowSecurityRlsModal(false)}
        />
      )}

      {ui.showAuditTrailModal && (
        <AuditTrailModal 
          tables={tables}
          updateTable={updateTable}
          onClose={() => ui.setShowAuditTrailModal(false)}
        />
      )}

      {ui.showWordPressModal && (
        <WordPressGeneratorModal 
          onClose={() => ui.setShowWordPressModal(false)}
        />
      )}

      {ui.showFullStackCodeGenModal && (
        <FullStackCodeGenModal
          isOpen={ui.showFullStackCodeGenModal}
          onClose={() => ui.setShowFullStackCodeGenModal(false)}
          tables={tables}
          relationships={relationships}
        />
      )}

      {ui.showNextcloudModal && (
        <NextcloudGeneratorModal 
          onClose={() => ui.setShowNextcloudModal(false)}
        />
      )}

      {ui.showConstructionOfflineModal && (
        <OfflineSyncDashboardModal
          isOpen={ui.showConstructionOfflineModal}
          onClose={() => ui.setShowConstructionOfflineModal(false)}
        />
      )}

      {ui.showIndustryInterfacesModal && (
        <IndustryInterfacesModal
          isOpen={ui.showIndustryInterfacesModal}
          onClose={() => ui.setShowIndustryInterfacesModal(false)}
          onImportToTable={(tableName, rows) => {
            // Import as new or updated table
            const newTable = {
              id: `tbl_${Date.now()}`,
              name: tableName,
              fields: [
                { id: 'f_id', name: 'id', type: 'AUTONUMBER' as any, isPrimaryKey: true, required: true },
                { id: 'f_oz', name: 'oz', type: 'OZ' as any, required: true },
                { id: 'f_titel', name: 'titel', type: 'TEXT' as any },
                { id: 'f_kurztext', name: 'kurztext', type: 'TEXT' as any, required: true },
                { id: 'f_menge', name: 'menge', type: 'NUMBER' as any },
                { id: 'f_einheit', name: 'einheit', type: 'GAEB_UNIT' as any },
                { id: 'f_ep', name: 'einzelpreis', type: 'CURRENCY' as any },
                { id: 'f_gp', name: 'gesamtpreis', type: 'CURRENCY' as any },
              ],
              data: rows.map((r, i) => ({ id: i + 1, ...r })),
            };
            addTable(newTable as any);
            ui.addToast(`Tabelle "${tableName}" mit ${rows.length} Positionen erfolgreich importiert.`, 'success');
          }}
        />
      )}

      {ui.showSqliteWasmModal && (
        <SqliteWasmStudioModal 
          isOpen={ui.showSqliteWasmModal}
          initialFile={ui.pendingSqliteFile}
          onClose={() => {
            ui.setShowSqliteWasmModal(false);
            ui.setPendingSqliteFile(null);
          }}
        />
      )}

      {ui.showOllamaModal && (
        <LocalOllamaCopilotModal 
          isOpen={ui.showOllamaModal}
          onClose={() => ui.setShowOllamaModal(false)}
        />
      )}

      {ui.showPluginGeneratorModal && (
        <PluginGeneratorModal 
          isOpen={ui.showPluginGeneratorModal}
          onClose={() => ui.setShowPluginGeneratorModal(false)}
        />
      )}

      {ui.showBaaSExportModal && (
        <BaaSExportModal 
          isOpen={ui.showBaaSExportModal}
          onClose={() => ui.setShowBaaSExportModal(false)}
        />
      )}

      {ui.showCollaborativeP2PModal && (
        <CollaborativeP2PModal 
          isOpen={ui.showCollaborativeP2PModal}
          onClose={() => ui.setShowCollaborativeP2PModal(false)}
        />
      )}

      {ui.showMobileWrapperModal && (
        <MobileWrapperExportModal 
          isOpen={ui.showMobileWrapperModal}
          onClose={() => ui.setShowMobileWrapperModal(false)}
        />
      )}

      {ui.showSyncMatrixModal && (
        <SyncMatrixModal 
          isOpen={ui.showSyncMatrixModal}
          onClose={() => ui.setShowSyncMatrixModal(false)}
        />
      )}

      {ui.showDockerDeployerModal && (
        <DockerCloudDeployerModal
          projectName={store.projectName || 'DBStudioApp'}
          tables={store.tables}
          relationships={store.relationships || []}
          onClose={() => ui.setShowDockerDeployerModal(false)}
          onAddToast={(msg, type) => addToast(msg, type || 'info')}
        />
      )}

      {ui.showExcelExportModal && (
        <ExcelExportModal
          tables={store.tables}
          queries={store.queries}
          relationships={store.relationships || []}
          initialSelectedTableId={ui.excelExportTableId || undefined}
          onClose={() => {
            ui.setShowExcelExportModal(false);
            ui.setExcelExportTableId(null);
          }}
          onAddToast={(msg, type) => addToast(msg, type || 'info')}
        />
      )}

      {ui.showAutomationModal && (
        <AutomationExportModal
          workflow={ui.activeObject && 'nodes' in ui.activeObject ? ui.activeObject : null}
          tables={store.tables}
          onClose={() => ui.setShowAutomationModal(false)}
          onShowToast={(msg, type) => addToast(msg, type || 'info')}
        />
      )}

      {ui.showWebhookHubModal && (
        <WebhookIngestionModal
          tables={store.tables}
          onClose={() => ui.setShowWebhookHubModal(false)}
          onShowToast={(msg, type) => addToast(msg, type || 'info')}
        />
      )}

      {ui.showCicdPipelineModal && (
        <CicdPipelineModal
          projectName={store.projectName || 'DBStudioApp'}
          onClose={() => ui.setShowCicdPipelineModal(false)}
          onShowToast={(msg, type) => addToast(msg, type || 'info')}
        />
      )}

      {ui.showAccessMdbModal && (
        <AccessMdbMigrationModal
          initialFile={ui.pendingAccessFile}
          onSaveTables={(newTables, newRelations, newQueries, newForms, newReports) => {
            newTables.forEach(t => addTable(t));
            if (newRelations && newRelations.length > 0) {
              store.setRelationships([...store.relationships, ...newRelations]);
            }
            if (newQueries && newQueries.length > 0) {
              store.setQueries([...store.queries, ...newQueries]);
            }
            if (newForms && newForms.length > 0) {
              store.setForms([...store.forms, ...newForms]);
            }
            if (newReports && newReports.length > 0) {
              store.setReports([...store.reports, ...newReports]);
            }
          }}
          onClose={() => {
            ui.setShowAccessMdbModal(false);
            ui.setPendingAccessFile(null);
          }}
          onShowToast={(msg, type) => addToast(msg, type || 'info')}
        />
      )}

      {ui.showAstCodeSyncModal && (
        <AstCodeSyncModal
          currentTables={tables}
          onApplyChanges={(updated) => {
            store.setTables(updated);
          }}
          onClose={() => ui.setShowAstCodeSyncModal(false)}
          onShowToast={(msg, type) => addToast(msg, type || 'info')}
        />
      )}

      {ui.showEfCoreModal && (
        <EfCoreExportModal
          isOpen={ui.showEfCoreModal}
          onClose={() => ui.setShowEfCoreModal(false)}
          onShowToast={(msg, type) => addToast(msg, type || 'info')}
        />
      )}

      {ui.showDesktopPackagingModal && (
        <DesktopPackageModal
          isOpen={ui.showDesktopPackagingModal}
          onClose={() => ui.setShowDesktopPackagingModal(false)}
          onShowToast={(msg, type) => addToast(msg, type || 'info')}
        />
      )}

      {ui.showWhitelabelDocModal && (
        <WhitelabelDocGeneratorModal
          isOpen={ui.showWhitelabelDocModal}
          onClose={() => ui.setShowWhitelabelDocModal(false)}
        />
      )}

      {ui.showClientApprovalModal && (
        <ClientApprovalPreviewModal
          isOpen={ui.showClientApprovalModal}
          onClose={() => ui.setShowClientApprovalModal(false)}
        />
      )}

      {ui.showOpenApiExporterModal && (
        <OpenApiPostmanExportModal
          isOpen={ui.showOpenApiExporterModal}
          onClose={() => ui.setShowOpenApiExporterModal(false)}
        />
      )}

      {ui.showCsvMigrationModal && (
        <CsvMigrationWizardModal
          isOpen={ui.showCsvMigrationModal}
          onClose={() => ui.setShowCsvMigrationModal(false)}
        />
      )}

      {ui.showProjectMergeModal && (
        <ProjectMergeModal
          isOpen={ui.showProjectMergeModal}
          onClose={() => ui.setShowProjectMergeModal(false)}
        />
      )}

      {ui.showDachTemplateHubModal && (
        <DachTemplateHubModal
          isOpen={ui.showDachTemplateHubModal}
          onClose={() => ui.setShowDachTemplateHubModal(false)}
        />
      )}

      {ui.showMultiFormatImportModal && (
        <MultiFormatSmartImportWizard
          isOpen={ui.showMultiFormatImportModal}
          targetTableId={ui.multiFormatImportTableId || undefined}
          onClose={() => {
            ui.setShowMultiFormatImportModal(false);
            ui.setMultiFormatImportTableId(null);
          }}
        />
      )}

      {messageModal && (
        <MessageModal 
          type={messageModal.type}
          title={messageModal.title}
          message={messageModal.message}
          onClose={onCloseMessage}
        />
      )}

      {/* Local Execution Bridge Runner & Live Console Modal */}
      {isRunnerModalOpen && (
        <BridgeRunnerModal 
          isOpen={isRunnerModalOpen}
          onClose={() => setRunnerModalOpen(false)}
          onOpenSettings={() => {
            ui.setIsBackstageOpen(true);
            ui.setBackstageActiveTab('optionen');
          }}
        />
      )}

      {/* Code Generation & Liability Disclaimer Modal */}
      {isDisclaimerModalOpen && <CodeGenDisclaimerModal />}
      </Suspense>
    </>
  );
};
