import { lazyNamed } from '../utils/lazyImport';

// Dashboard & Info
export const WelcomeView = lazyNamed(() => import('../features/dashboard/WelcomeView'), 'WelcomeView');
export const AppInfoView = lazyNamed(() => import('../features/dashboard/AppInfoView'), 'AppInfoView');

// Tables & Relationships
export const TableDesigner = lazyNamed(() => import('../features/tables/TableDesigner'), 'TableDesigner');
export const TableView = lazyNamed(() => import('../features/tables/TableView'), 'TableView');
export const DataSeederView = lazyNamed(() => import('../features/tables/DataSeederView'), 'DataSeederView');
export const RelationshipsView = lazyNamed(() => import('../features/relationships/RelationshipsView'), 'RelationshipsView');

// Queries
export const QueryDesignerView = lazyNamed(() => import('../features/queries/QueryDesignerView'), 'QueryDesignerView');
export const QueryResultsView = lazyNamed(() => import('../features/queries/QueryResultsView'), 'QueryResultsView');

// Reports, Dashboards & Charts
export const ReportView = lazyNamed(() => import('../features/reports/ReportView'), 'ReportView');
export const ReportDesignerView = lazyNamed(() => import('../features/reports/ReportDesignerView'), 'ReportDesignerView');
export const DashboardDesigner = lazyNamed(() => import('../features/reports/DashboardDesigner'), 'DashboardDesigner');
export const ChartView = lazyNamed(() => import('../features/charts/ChartView'), 'ChartView');

// Forms
export const FormView = lazyNamed(() => import('../features/forms/FormView'), 'FormView');
export const FormDesignerView = lazyNamed(() => import('../features/forms/FormDesignerView'), 'FormDesignerView');

// Pages & SDUI
export const PageDesigner = lazyNamed(() => import('../features/pages/PageDesigner'), 'PageDesigner');
export const PageView = lazyNamed(() => import('../features/pages/PageView'), 'PageView');
export const CustomComponentDesigner = lazyNamed(() => import('../features/pages/custom_components'), 'CustomComponentDesigner');
export const CustomComponentsManager = lazyNamed(() => import('../features/pages/custom_components'), 'CustomComponentsManager');

// Workflows, Logic & Scheduling
export const WorkflowDesigner = lazyNamed(() => import('../features/workflows/WorkflowDesigner'), 'WorkflowDesigner');
export const SchedulerView = lazyNamed(() => import('../features/scheduler/SchedulerView'), 'SchedulerView');
export const LogicDesigner = lazyNamed(() => import('../features/logic/LogicDesigner'), 'LogicDesigner');
export const LifecycleDesigner = lazyNamed(() => import('../features/logic/LifecycleDesigner'), 'LifecycleDesigner');

// Backend & Code Generation
export const BackendView = lazyNamed(() => import('../features/backend/BackendView'), 'BackendView');
export const DbstudioBackendView = lazyNamed(() => import('../features/backend/DbstudioBackendView'), 'DbstudioBackendView');
export const ApiRoutingDesigner = lazyNamed(() => import('../features/backend/ApiRoutingDesigner'), 'ApiRoutingDesigner');
export const MultiTenancyWizard = lazyNamed(() => import('../features/backend/MultiTenancyWizard'), 'MultiTenancyWizard');

// Navigation, Themes & Projects
export const NavigationDesigner = lazyNamed(() => import('../features/navigation/NavigationDesigner'), 'NavigationDesigner');
export const ThemeDesigner = lazyNamed(() => import('../features/themes/ThemeDesigner'), 'ThemeDesigner');
export const ProjectManagementView = lazyNamed(() => import('../features/projects/ProjectManagementView'), 'ProjectManagementView');

// Tools, AI & Collaboration
export const RoadmapView = lazyNamed(() => import('../features/tools/RoadmapView'), 'RoadmapView');
export const VersionControlView = lazyNamed(() => import('../features/tools/VersionControlView'), 'VersionControlView');
export const AuditTrailView = lazyNamed(() => import('../features/tools/AuditTrailView'), 'AuditTrailView');
export const ApiImportView = lazyNamed(() => import('../features/tools/ApiImportView'), 'ApiImportView');
export const LiveDatabaseSyncView = lazyNamed(() => import('../features/tools/LiveDatabaseSyncView'), 'LiveDatabaseSyncView');
export const AiSwarmDashboard = lazyNamed(() => import('../features/ai/AiSwarmDashboard'), 'AiSwarmDashboard');
export const TicketBoard = lazyNamed(() => import('./TicketBoard'), 'TicketBoard');
