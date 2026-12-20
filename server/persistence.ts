import fs from "fs";
import path from "path";
import { DATA_DIR } from "./utils";
import { resolveConfinedPath } from "./security";

export interface StoredUserRecord {
  id: string;
  email: string;
  name: string;
  role: "ADMIN" | "MANAGER" | "MEMBER" | "VIEWER";
  passwordHash: string;
  createdAt: number;
}

export interface ClaimedAdminRecord {
  id: string;
  email: string;
  name: string;
  passwordHash: string;
  createdAt: number;
}

export interface PersistedServerData {
  version: number;
  claimedAdmin: ClaimedAdminRecord | null;
  registeredUsers: StoredUserRecord[];
  teamProjects: any[];
  teamMembers: any[];
  chatMessages: any[];
  serverProjectsStore: any[];
  isAdConfigured: boolean;
  sqlSyncHistoryLogs: Array<{
    timestamp: string;
    action: string;
    details: string;
    status: string;
  }>;
}

const STORE_FILENAME = "server_store.json";
const STORE_TMP_FILENAME = "server_store.json.tmp";

function getStorePath(): string {
  return resolveConfinedPath(DATA_DIR, STORE_FILENAME);
}

function getTempStorePath(): string {
  return resolveConfinedPath(DATA_DIR, STORE_TMP_FILENAME);
}

export function loadPersistedServerData(): Partial<PersistedServerData> | null {
  try {
    const filePath = getStorePath();
    if (!fs.existsSync(filePath)) return null;
    const raw = fs.readFileSync(filePath, "utf-8");
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object") return null;
    return parsed as Partial<PersistedServerData>;
  } catch (err) {
    console.error("[Persistence] Fehler beim Laden von server_store.json:", err);
    return null;
  }
}

export function savePersistedServerData(data: PersistedServerData): void {
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }

    // Ensure no accidental plaintext password fields are ever written to disk
    const sanitizedUsers: StoredUserRecord[] = (data.registeredUsers || [])
      .filter((u) => u && u.email && u.passwordHash)
      .map((u) => ({
        id: u.id,
        email: u.email,
        name: u.name,
        role: u.role,
        passwordHash: u.passwordHash,
        createdAt: u.createdAt || Date.now()
      }));

    const payload: PersistedServerData = {
      version: 1,
      claimedAdmin: data.claimedAdmin,
      registeredUsers: sanitizedUsers,
      teamProjects: data.teamProjects || [],
      teamMembers: data.teamMembers || [],
      chatMessages: (data.chatMessages || []).slice(-500),
      serverProjectsStore: data.serverProjectsStore || [],
      isAdConfigured: Boolean(data.isAdConfigured),
      sqlSyncHistoryLogs: (data.sqlSyncHistoryLogs || []).slice(-200)
    };

    const tmpPath = getTempStorePath();
    const finalPath = getStorePath();
    fs.writeFileSync(tmpPath, JSON.stringify(payload, null, 2), { encoding: "utf-8", mode: 0o600 });
    fs.renameSync(tmpPath, finalPath);
  } catch (err) {
    console.error("[Persistence] Fehler beim Speichern von server_store.json:", err);
  }
}
