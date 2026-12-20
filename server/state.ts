import {
  ClaimedAdminRecord,
  StoredUserRecord,
  loadPersistedServerData,
  savePersistedServerData
} from "./persistence";

const persisted = loadPersistedServerData();

const defaultTeamProjects = [
  {
    id: "proj_billing",
    name: "Kunden- & Rechnungsverwaltung",
    description: "Zentrales Rechnungsprojekt des Finanz-Teams",
    status: "AKTIV",
    memberCount: 3,
    isCloud: true,
    owner: "Administrator",
    ownerEmail: "admin@dbstudio.local",
    teamMembers: [
      { id: "m1", email: "admin@dbstudio.local", name: "Administrator", role: "Owner", status: "AKTIV" },
      { id: "m2", email: "sarah.web@firma.de", name: "Sarah Müller", role: "Entwicklerin", status: "AKTIV" },
      { id: "m3", email: "tom.db@firma.de", name: "Tom Schmidt", role: "Architekt", status: "AKTIV" }
    ]
  },
  {
    id: "proj_inventory",
    name: "Lagerbestand & Logistik",
    description: "Echtzeit-Tracking für das Hauptlager",
    status: "ENTWURF",
    memberCount: 2,
    isCloud: true,
    owner: "Administrator",
    ownerEmail: "admin@dbstudio.local",
    teamMembers: [
      { id: "m1", email: "admin@dbstudio.local", name: "Administrator", role: "Owner", status: "AKTIV" },
      { id: "m2", email: "sarah.web@firma.de", name: "Sarah Müller", role: "Entwicklerin", status: "AKTIV" }
    ]
  }
];

const defaultTeamMembers = [
  { email: "admin@dbstudio.local", role: "Administrator", name: "Administrator", source: "Lokal" },
  { email: "sarah.web@firma.de", role: "Entwicklerin", name: "Sarah Müller", source: "AD / Active Directory" },
  { email: "tom.db@firma.de", role: "Architekt", name: "Tom Schmidt", source: "AD / Active Directory" }
];

const defaultSqlLogs = [
  {
    timestamp: new Date(Date.now() - 600000).toISOString(),
    action: "CONNECT",
    details: "Server-Persistenz initialisiert",
    status: "SUCCESS"
  }
];

// Persistent-backed server state
export const state = {
  claimedAdmin: (persisted?.claimedAdmin ?? null) as ClaimedAdminRecord | null,
  registeredUsers: (persisted?.registeredUsers ?? []) as StoredUserRecord[],
  teamProjects: (persisted?.teamProjects ?? defaultTeamProjects) as any[],
  teamMembers: (persisted?.teamMembers ?? defaultTeamMembers) as any[],
  isAdConfigured: persisted?.isAdConfigured ?? false,
  chatMessages: (persisted?.chatMessages ?? []) as any[],

  // Ephemeral runtime process registry for deployed server runners
  deployedRunners: new Map<number, {
    port: number;
    pid: number;
    projectName: string;
    language: string;
    status: "RUNNING" | "STOPPED" | "ERROR";
    startedAt: number;
    code: string;
    logs: string[];
  }>(),

  // Projects & Sync Store
  serverProjectsStore: (persisted?.serverProjectsStore ?? []) as any[],

  // External SQL Config & Logs (metadata only — passwords are never persisted here)
  externalSqlConnected: false,
  externalSqlConfig: {
    type: "mssql",
    host: "localhost",
    port: 1433,
    database: "production_db",
    username: "",
    ssl: true,
    lastSync: new Date().toISOString()
  },

  sqlSyncHistoryLogs: (persisted?.sqlSyncHistoryLogs ?? defaultSqlLogs) as Array<{
    timestamp: string;
    action: string;
    details: string;
    status: string;
  }>
};

export function persistServerState(): void {
  savePersistedServerData({
    version: 1,
    claimedAdmin: state.claimedAdmin,
    registeredUsers: state.registeredUsers,
    teamProjects: state.teamProjects,
    teamMembers: state.teamMembers,
    chatMessages: state.chatMessages,
    serverProjectsStore: state.serverProjectsStore,
    isAdConfigured: state.isAdConfigured,
    sqlSyncHistoryLogs: state.sqlSyncHistoryLogs
  });
}
