import { lazyNamed } from '../../utils/lazyImport';

// Report & Form Wizards
export const ReportWizardModal = lazyNamed(() => import('../../features/reports/ReportWizardModal'), 'ReportWizardModal');
export const FormWizardModal = lazyNamed(() => import('../../features/forms/FormWizardModal'), 'FormWizardModal');

// Backend & Security Modals
export const ElectronSettingsModal = lazyNamed(() => import('../../features/backend/ElectronSettingsModal'), 'ElectronSettingsModal');
export const SecurityManagerModal = lazyNamed(() => import('../../features/security/SecurityManagerModal'), 'SecurityManagerModal');
export const DeploymentModal = lazyNamed(() => import('../../features/backend/components/DeploymentModal'), 'DeploymentModal');
export const WhitelabelModal = lazyNamed(() => import('../../features/backend/WhitelabelModal'), 'WhitelabelModal');
export const EnvironmentManagerModal = lazyNamed(() => import('../../features/backend/EnvironmentManagerModal'), 'EnvironmentManagerModal');
export const MigrationManagerModal = lazyNamed(() => import('../../features/backend/MigrationManagerModal'), 'MigrationManagerModal');
export const IntegrationsModal = lazyNamed(() => import('../../features/backend/IntegrationsModal'), 'IntegrationsModal');
export const OfflineSyncGeneratorModal = lazyNamed(() => import('../../features/backend/components/OfflineSyncGeneratorModal'), 'OfflineSyncGeneratorModal');
export const SecurityRlsModal = lazyNamed(() => import('../../features/security/SecurityRlsModal'), 'SecurityRlsModal');
export const AuditTrailModal = lazyNamed(() => import('../../features/audit-trail/AuditTrailModal'), 'AuditTrailModal');

// Query Wizards
export const DuplicateWizard = lazyNamed(() => import('../../features/queries/wizards/QueryWizards'), 'DuplicateWizard');
export const InconsistencyWizard = lazyNamed(() => import('../../features/queries/wizards/QueryWizards'), 'InconsistencyWizard');
export const AppendQueryWizard = lazyNamed(() => import('../../features/queries/wizards/AppendQueryWizard'), 'AppendQueryWizard');
export const DeleteQueryWizard = lazyNamed(() => import('../../features/queries/wizards/DeleteQueryWizard'), 'DeleteQueryWizard');
export const UpdateQueryWizard = lazyNamed(() => import('../../features/queries/wizards/UpdateQueryWizard'), 'UpdateQueryWizard');
export const MakeTableWizard = lazyNamed(() => import('../../features/queries/wizards/MakeTableWizard'), 'MakeTableWizard');

// Data & Import Wizards
export const ExcelImportWizard = lazyNamed(() => import('../../features/tools/ExcelImportWizard'), 'ExcelImportWizard');
export const AccessImportWizard = lazyNamed(() => import('../../features/tools/AccessImportWizard'), 'AccessImportWizard');
export const DummyDataWizard = lazyNamed(() => import('../../features/tools/DummyDataWizard'), 'DummyDataWizard');
export const SharePointImportWizard = lazyNamed(() => import('../../features/tools/SharePointImportWizard'), 'SharePointImportWizard');
export const SchemaImportWizard = lazyNamed(() => import('../../features/tools/SchemaImportWizard'), 'SchemaImportWizard');
export const MultiFormatSmartImportWizard = lazyNamed(() => import('../../features/tools/MultiFormatSmartImportWizard'), 'MultiFormatSmartImportWizard');
export const AccessMdbMigrationModal = lazyNamed(() => import('../../features/access-migration/components/AccessMdbMigrationModal'), 'AccessMdbMigrationModal');

// Info, Templates & Schema Tools
export const ButtonInfoModal = lazyNamed(() => import('./ButtonInfoModal'), 'ButtonInfoModal');
export const TableTemplateManagerModal = lazyNamed(() => import('../../features/tables/TableTemplateManagerModal'), 'TableTemplateManagerModal');
export const SchemaDiffModal = lazyNamed(() => import('../../features/schema-diff/SchemaDiffModal'), 'SchemaDiffModal');
export const OpenApiMockServerModal = lazyNamed(() => import('../../features/openapi/OpenApiMockServerModal'), 'OpenApiMockServerModal');
export const AstCodeSyncModal = lazyNamed(() => import('../../features/ast-sync/components/AstCodeSyncModal'), 'AstCodeSyncModal');
export const ProjectMergeModal = lazyNamed(() => import('../../features/projects/merger/ProjectMergeModal'), 'ProjectMergeModal');
export const DachTemplateHubModal = lazyNamed(() => import('../../features/templates/DachTemplateHubModal'), 'DachTemplateHubModal');

// AI Copilots
export const AiSchemaQueryCopilotModal = lazyNamed(() => import('../../features/ai/AiSchemaQueryCopilotModal'), 'AiSchemaQueryCopilotModal');
export const LocalOllamaCopilotModal = lazyNamed(() => import('../../features/ai/components/LocalOllamaCopilotModal'), 'LocalOllamaCopilotModal');

// Code Generation, CMS & Ecosystems
export const WordPressGeneratorModal = lazyNamed(() => import('../../features/wordpress/WordPressGeneratorModal'), 'WordPressGeneratorModal');
export const FullStackCodeGenModal = lazyNamed(() => import('../../features/codegen/FullStackCodeGenModal'), 'FullStackCodeGenModal');
export const NextcloudGeneratorModal = lazyNamed(() => import('../../features/nextcloud/NextcloudGeneratorModal'), 'NextcloudGeneratorModal');
export const PluginGeneratorModal = lazyNamed(() => import('../../features/generators/PluginGeneratorModal'), 'PluginGeneratorModal');
export const BaaSExportModal = lazyNamed(() => import('../../features/backend/plugins/BaaSExportModal'), 'BaaSExportModal');
export const MobileWrapperExportModal = lazyNamed(() => import('../../features/generators/MobileWrapperExportModal'), 'MobileWrapperExportModal');
export const EfCoreExportModal = lazyNamed(() => import('../../features/generators/EfCoreExportModal'), 'EfCoreExportModal');
export const DesktopPackageModal = lazyNamed(() => import('../../features/generators/DesktopPackageModal'), 'DesktopPackageModal');

// Construction, Sync & SQLite WASM
export const OfflineSyncDashboardModal = lazyNamed(() => import('../../features/offline-sync'), 'OfflineSyncDashboardModal');
export const IndustryInterfacesModal = lazyNamed(() => import('../../features/industry-interfaces'), 'IndustryInterfacesModal');
export const SqliteWasmStudioModal = lazyNamed(() => import('../../features/backend/sqlite/SqliteWasmStudioModal'), 'SqliteWasmStudioModal');
export const CollaborativeP2PModal = lazyNamed(() => import('../../features/collaboration/components/CollaborativeP2PModal'), 'CollaborativeP2PModal');
export const SyncMatrixModal = lazyNamed(() => import('../../features/sync-matrix'), 'SyncMatrixModal');

// DevOps, Automation & Excel Export
export const DockerCloudDeployerModal = lazyNamed(() => import('../../features/deployment'), 'DockerCloudDeployerModal');
export const CicdPipelineModal = lazyNamed(() => import('../../features/deployment/components/CicdPipelineModal'), 'CicdPipelineModal');
export const ExcelExportModal = lazyNamed(() => import('../../features/excel-engine'), 'ExcelExportModal');
export const AutomationExportModal = lazyNamed(() => import('../../features/automation/components/AutomationExportModal'), 'AutomationExportModal');
export const WebhookIngestionModal = lazyNamed(() => import('../../features/webhooks/components/WebhookIngestionModal'), 'WebhookIngestionModal');

// Agency Suite
export const WhitelabelDocGeneratorModal = lazyNamed(() => import('../../features/agency/WhitelabelDocGeneratorModal'), 'WhitelabelDocGeneratorModal');
export const ClientApprovalPreviewModal = lazyNamed(() => import('../../features/agency/ClientApprovalPreviewModal'), 'ClientApprovalPreviewModal');
export const OpenApiPostmanExportModal = lazyNamed(() => import('../../features/agency/OpenApiPostmanExportModal'), 'OpenApiPostmanExportModal');
export const CsvMigrationWizardModal = lazyNamed(() => import('../../features/agency/CsvMigrationWizardModal'), 'CsvMigrationWizardModal');

// Local Bridge & Legal Disclaimer
export const BridgeRunnerModal = lazyNamed(() => import('./BridgeRunnerModal'), 'BridgeRunnerModal');
export const CodeGenDisclaimerModal = lazyNamed(() => import('./CodeGenDisclaimerModal'), 'CodeGenDisclaimerModal');
