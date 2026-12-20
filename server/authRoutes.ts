import crypto from "crypto";
import { Router } from "express";
import { state, persistServerState } from "./state";
import {
  AuthenticatedRequest,
  extractAuthUser,
  hashPassword,
  requireAdmin,
  requireAuth,
  signJwt,
  timingSafeStringEqual,
  verifyPassword
} from "./security";

export const authRouter = Router();

function getEnvAdminPasscode(): string {
  return (process.env.ADMIN_PASSCODE || "").trim();
}

function getEnvAdminEmail(): string {
  return (process.env.ADMIN_EMAIL || "admin@dbstudio.local").trim().toLowerCase();
}

function hasAnyAdminConfigured(): boolean {
  if (getEnvAdminPasscode().length > 0) return true;
  if (state.claimedAdmin) return true;
  return state.registeredUsers.some((u) => u.role === "ADMIN");
}

// Auth status & first-run bootstrap check
authRouter.get("/status", (req: AuthenticatedRequest, res) => {
  const authUser = extractAuthUser(req);
  const hasEnvAdmin = getEnvAdminPasscode().length > 0;
  const needsAdminSetup = !hasAnyAdminConfigured();

  res.json({
    needsAdminSetup,
    hasEnvAdmin,
    isAuthenticated: Boolean(authUser),
    user: authUser
      ? {
          id: authUser.sub,
          email: authUser.email,
          name: authUser.name,
          role: authUser.role
        }
      : null
  });
});

// One-time atomic first-run admin bootstrap (locks itself once claimed or when ADMIN_PASSCODE is set)
authRouter.post("/setup-admin", (req, res) => {
  if (getEnvAdminPasscode().length > 0) {
    res.status(409).json({
      error: "Administrator-Zugang ist bereits über Umgebungsvariablen (ADMIN_PASSCODE) konfiguriert."
    });
    return;
  }

  if (state.claimedAdmin || state.registeredUsers.some((u) => u.role === "ADMIN")) {
    res.status(409).json({
      error: "Ein Administrator-Konto wurde bereits eingerichtet."
    });
    return;
  }

  const rawEmail = String(req.body?.email || "").trim().toLowerCase();
  const password = String(req.body?.password || "");
  const name = String(req.body?.name || "Administrator").trim().slice(0, 80);

  if (!rawEmail || !rawEmail.includes("@")) {
    res.status(400).json({ error: "Bitte eine gültige Administrator-E-Mail angeben." });
    return;
  }
  if (password.length < 8) {
    res.status(400).json({ error: "Das Passwort muss mindestens 8 Zeichen lang sein." });
    return;
  }

  const adminRecord = {
    id: `adm_${crypto.randomBytes(6).toString("hex")}`,
    email: rawEmail,
    name: name || "Administrator",
    passwordHash: hashPassword(password),
    createdAt: Date.now()
  };

  state.claimedAdmin = adminRecord;

  if (!state.teamMembers.some((m) => m.email.toLowerCase() === rawEmail)) {
    state.teamMembers.unshift({
      email: rawEmail,
      role: "Administrator",
      name: adminRecord.name,
      source: "Lokal"
    });
  }

  persistServerState();

  const token = signJwt({
    sub: adminRecord.id,
    email: adminRecord.email,
    name: adminRecord.name,
    role: "ADMIN"
  });

  res.status(201).json({
    success: true,
    token,
    user: {
      id: adminRecord.id,
      username: adminRecord.email,
      name: adminRecord.name,
      email: adminRecord.email,
      role: "ADMIN"
    }
  });
});

// Authentication & Session Endpoint (scrypt verification + signed HS256 JWT)
authRouter.post("/login", (req, res) => {
  const rawUsername = String(req.body?.username || req.body?.email || "").trim();
  const password = String(req.body?.password || "");

  if (!rawUsername || !password) {
    res.status(400).json({ error: "E-Mail/Benutzername und Passwort sind erforderlich." });
    return;
  }

  const email = (rawUsername.includes("@") ? rawUsername : `${rawUsername}@dbstudio.local`).toLowerCase();

  // 1. Environment-configured admin passcode always takes precedence when set
  const envPasscode = getEnvAdminPasscode();
  const envAdminEmail = getEnvAdminEmail();
  if (
    envPasscode.length > 0 &&
    (email === envAdminEmail || rawUsername.toLowerCase() === "admin") &&
    timingSafeStringEqual(password, envPasscode)
  ) {
    const token = signJwt({
      sub: "adm_env",
      email: envAdminEmail,
      name: "Administrator",
      role: "ADMIN"
    });
    res.json({
      success: true,
      token,
      user: {
        id: "adm_env",
        username: envAdminEmail,
        name: "Administrator",
        email: envAdminEmail,
        role: "ADMIN"
      }
    });
    return;
  }

  // 2. Claimed first-run admin account (when env passcode is not overriding)
  if (
    envPasscode.length === 0 &&
    state.claimedAdmin &&
    state.claimedAdmin.email.toLowerCase() === email &&
    verifyPassword(password, state.claimedAdmin.passwordHash)
  ) {
    const admin = state.claimedAdmin;
    const token = signJwt({
      sub: admin.id,
      email: admin.email,
      name: admin.name,
      role: "ADMIN"
    });
    res.json({
      success: true,
      token,
      user: {
        id: admin.id,
        username: admin.email,
        name: admin.name,
        email: admin.email,
        role: "ADMIN"
      }
    });
    return;
  }

  // 3. Registered local users (scrypt hash verification)
  const localUser = state.registeredUsers.find(
    (u) => u.email.toLowerCase() === email
  );
  if (localUser && verifyPassword(password, localUser.passwordHash)) {
    const token = signJwt({
      sub: localUser.id,
      email: localUser.email,
      name: localUser.name,
      role: localUser.role
    });
    res.json({
      success: true,
      token,
      user: {
        id: localUser.id,
        username: localUser.email,
        name: localUser.name,
        email: localUser.email,
        role: localUser.role
      }
    });
    return;
  }

  res.status(401).json({
    error: "Ungültige Anmeldedaten. Bitte prüfen Sie E-Mail und Passwort."
  });
});

authRouter.post("/register", (req, res) => {
  const email = String(req.body?.email || "").trim().toLowerCase();
  const password = String(req.body?.password || "");
  const name = String(req.body?.name || "").trim().slice(0, 80);

  if (!email || !email.includes("@")) {
    res.status(400).json({ error: "Eine gültige E-Mail-Adresse ist erforderlich." });
    return;
  }
  if (password.length < 8) {
    res.status(400).json({ error: "Das Passwort muss mindestens 8 Zeichen lang sein." });
    return;
  }

  const emailTaken =
    state.registeredUsers.some((u) => u.email.toLowerCase() === email) ||
    (state.claimedAdmin && state.claimedAdmin.email.toLowerCase() === email) ||
    (getEnvAdminPasscode().length > 0 && getEnvAdminEmail() === email);

  if (emailTaken) {
    res.status(409).json({ error: "Ein Benutzer mit dieser E-Mail existiert bereits." });
    return;
  }

  // Public self-registration always receives standard MEMBER role (no privilege escalation)
  const newUser = {
    id: `usr_${crypto.randomBytes(6).toString("hex")}`,
    email,
    passwordHash: hashPassword(password),
    name: name || email.split("@")[0],
    role: "MEMBER" as const,
    createdAt: Date.now()
  };

  state.registeredUsers.push(newUser);

  if (!state.teamMembers.some((m) => m.email.toLowerCase() === email)) {
    state.teamMembers.push({
      email,
      role: "Entwickler",
      name: newUser.name,
      source: "Lokal"
    });
  }

  persistServerState();

  const token = signJwt({
    sub: newUser.id,
    email: newUser.email,
    name: newUser.name,
    role: newUser.role
  });

  res.status(201).json({
    success: true,
    token,
    user: {
      id: newUser.id,
      email: newUser.email,
      name: newUser.name,
      role: newUser.role
    }
  });
});

// Active Directory / LDAP Status Check (protected)
authRouter.get("/ldap-check", requireAuth, (_req, res) => {
  res.json({
    isAdConfigured: state.isAdConfigured,
    serverAddress: "ldap://ads.firma.local:389",
    baseDn: "DC=firma,DC=local",
    users: state.teamMembers
  });
});

// Toggle AD Simulation (admin only)
authRouter.post("/ldap-toggle", requireAdmin, (_req, res) => {
  state.isAdConfigured = !state.isAdConfigured;
  persistServerState();
  res.json({
    isAdConfigured: state.isAdConfigured,
    message: state.isAdConfigured ? "Active Directory Controller gekoppelt" : "Active Directory Offline"
  });
});

// Chat Endpoints (authenticated + persisted)
export const chatRouter = Router();

chatRouter.get("/messages", requireAuth, (_req, res) => {
  res.json(state.chatMessages);
});

chatRouter.post("/messages", requireAuth, (req: AuthenticatedRequest, res) => {
  const text = String(req.body?.text || req.body?.content || "").trim();
  if (!text) {
    res.status(400).json({ error: "Nachrichtentext darf nicht leer sein." });
    return;
  }

  const msg = {
    ...req.body,
    id: req.body?.id || `msg_${crypto.randomBytes(6).toString("hex")}`,
    senderEmail: req.authUser?.email,
    senderName: req.authUser?.name || req.body?.senderName || "Benutzer",
    timestamp: Date.now()
  };

  state.chatMessages.push(msg);
  persistServerState();
  res.status(201).json(msg);
});

// Directory Endpoints (require verified Bearer token)
const directoryUsers = [
  { username: "firma\\sarah.web", displayName: "Sarah Müller", email: "sarah.web@firma.de", department: "IT-Entwicklung", groups: ["firma\\entwickler", "firma\\mitarbeiter"] },
  { username: "firma\\tom.db", displayName: "Tom Schmidt", email: "tom.db@firma.de", department: "Datenbanken", groups: ["firma\\architekten", "firma\\mitarbeiter"] },
  { username: "firma\\frank.weber", displayName: "Frank Weber", email: "frank.weber@firma.de", department: "Geschäftsführung", groups: ["firma\\leitung"] },
  { username: "firma\\julia.klein", displayName: "Julia Klein", email: "julia.klein@firma.de", department: "HR & Personal", groups: ["firma\\hr", "firma\\mitarbeiter"] }
];

export const adRouter = Router();

adRouter.get("/whoami", (req: AuthenticatedRequest, res) => {
  const authUser = extractAuthUser(req);
  if (!authUser) {
    res.json({
      username: "guest",
      userId: "guest",
      email: "",
      isAuthenticated: false,
      roles: ["Guest"]
    });
    return;
  }

  res.json({
    username: authUser.email,
    displayName: authUser.name,
    email: authUser.email,
    userId: authUser.sub,
    isAuthenticated: true,
    roles: authUser.role === "ADMIN" ? ["Administrator", "Manager", "Developer", "User"] : ["User"]
  });
});

adRouter.get("/me", requireAuth, (req: AuthenticatedRequest, res) => {
  const authUser = req.authUser!;
  res.json({
    username: authUser.email,
    displayName: authUser.name,
    email: authUser.email,
    department: authUser.role === "ADMIN" ? "Administration" : "Entwicklung",
    groups: authUser.role === "ADMIN" ? ["administratoren", "mitarbeiter"] : ["mitarbeiter"]
  });
});

adRouter.get("/search", requireAuth, (req, res) => {
  const query = String(req.query.q || req.query.search || "").toLowerCase();
  if (!query) {
    res.json(directoryUsers);
    return;
  }
  const filtered = directoryUsers.filter(
    (u) =>
      u.displayName.toLowerCase().includes(query) ||
      u.username.toLowerCase().includes(query) ||
      u.email.toLowerCase().includes(query)
  );
  res.json(filtered);
});

adRouter.get("/users", requireAuth, (_req, res) => {
  res.json(directoryUsers);
});
