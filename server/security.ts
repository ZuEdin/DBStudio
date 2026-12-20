import crypto from "crypto";
import dns from "dns";
import net from "net";
import path from "path";
import type { Request, Response, NextFunction } from "express";

export type AuthRole = "ADMIN" | "MANAGER" | "MEMBER" | "VIEWER";

export interface AuthTokenPayload {
  sub: string;
  email: string;
  name: string;
  role: AuthRole;
  iat: number;
  exp: number;
}

export interface AuthenticatedRequest extends Request {
  authUser?: AuthTokenPayload;
}

// Ephemeral in-memory fallback keys when env vars are not provided
const FALLBACK_JWT_KEY = crypto.randomBytes(32);
const FALLBACK_ENCRYPTION_KEY = crypto.randomBytes(32);

function getJwtKey(): Buffer {
  const envSecret = process.env.JWT_SECRET?.trim();
  if (envSecret && envSecret.length >= 16) {
    return crypto.createHash("sha256").update(envSecret).digest();
  }
  return FALLBACK_JWT_KEY;
}

function getEncryptionKey(): Buffer {
  const envKey = process.env.SECRETS_ENCRYPTION_KEY?.trim();
  if (envKey && envKey.length >= 16) {
    return crypto.createHash("sha256").update(envKey).digest();
  }
  return FALLBACK_ENCRYPTION_KEY;
}

// --- Password Hashing (scrypt + random salt + timingSafeEqual) ---

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString("hex");
  const derived = crypto.scryptSync(password, salt, 64).toString("hex");
  return `scrypt$${salt}$${derived}`;
}

export function verifyPassword(password: string, storedHash: string): boolean {
  if (!password || !storedHash || !storedHash.startsWith("scrypt$")) {
    return false;
  }
  const parts = storedHash.split("$");
  if (parts.length !== 3) return false;
  const [, salt, expectedHex] = parts;
  if (!salt || !expectedHex) return false;

  try {
    const derived = crypto.scryptSync(password, salt, 64);
    const expected = Buffer.from(expectedHex, "hex");
    if (derived.length !== expected.length) return false;
    return crypto.timingSafeEqual(derived, expected);
  } catch {
    return false;
  }
}

export function timingSafeStringEqual(a: string, b: string): boolean {
  const hashA = crypto.createHash("sha256").update(a).digest();
  const hashB = crypto.createHash("sha256").update(b).digest();
  return crypto.timingSafeEqual(hashA, hashB);
}

// --- Signed JWT (HMAC-SHA256 / HS256) ---

function base64UrlEncode(input: Buffer | string): string {
  return Buffer.from(input)
    .toString("base64")
    .replace(/=/g, "")
    .replace(/\+/g, "-")
    .replace(/\//g, "_");
}

function base64UrlDecode(input: string): Buffer {
  const padded = input.replace(/-/g, "+").replace(/_/g, "/") + "=".repeat((4 - (input.length % 4)) % 4);
  return Buffer.from(padded, "base64");
}

export function signJwt(
  payload: Omit<AuthTokenPayload, "iat" | "exp">,
  expiresInSeconds = 60 * 60 * 8
): string {
  const now = Math.floor(Date.now() / 1000);
  const fullPayload: AuthTokenPayload = {
    ...payload,
    iat: now,
    exp: now + expiresInSeconds
  };

  const headerPart = base64UrlEncode(JSON.stringify({ alg: "HS256", typ: "JWT" }));
  const payloadPart = base64UrlEncode(JSON.stringify(fullPayload));
  const signingInput = `${headerPart}.${payloadPart}`;
  const signature = crypto
    .createHmac("sha256", getJwtKey())
    .update(signingInput)
    .digest();

  return `${signingInput}.${base64UrlEncode(signature)}`;
}

export function verifyJwt(token: string): AuthTokenPayload | null {
  if (!token || typeof token !== "string") return null;
  const parts = token.split(".");
  if (parts.length !== 3) return null;

  const [headerPart, payloadPart, signaturePart] = parts;
  try {
    const header = JSON.parse(base64UrlDecode(headerPart).toString("utf-8"));
    if (header?.alg !== "HS256" || header?.typ !== "JWT") return null;

    const expectedSig = crypto
      .createHmac("sha256", getJwtKey())
      .update(`${headerPart}.${payloadPart}`)
      .digest();
    const actualSig = base64UrlDecode(signaturePart);

    if (expectedSig.length !== actualSig.length || !crypto.timingSafeEqual(expectedSig, actualSig)) {
      return null;
    }

    const payload = JSON.parse(base64UrlDecode(payloadPart).toString("utf-8")) as AuthTokenPayload;
    const now = Math.floor(Date.now() / 1000);
    if (!payload.sub || !payload.email || typeof payload.exp !== "number" || payload.exp <= now) {
      return null;
    }
    return payload;
  } catch {
    return null;
  }
}

// --- AES-256-GCM Secret Encryption ---

const SECRET_PREFIX = "enc:v1:";
export const MASKED_SECRET = "••••••••";

export function encryptSecret(plaintext?: string): string {
  if (!plaintext) return "";
  if (plaintext.startsWith(SECRET_PREFIX)) return plaintext;
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv("aes-256-gcm", getEncryptionKey(), iv);
  const encrypted = Buffer.concat([cipher.update(plaintext, "utf8"), cipher.final()]);
  const authTag = cipher.getAuthTag();
  return `${SECRET_PREFIX}${iv.toString("hex")}:${authTag.toString("hex")}:${encrypted.toString("hex")}`;
}

export function decryptSecret(stored?: string): string {
  if (!stored) return "";
  if (!stored.startsWith(SECRET_PREFIX)) {
    return stored; // Legacy plaintext graceful read
  }
  try {
    const body = stored.slice(SECRET_PREFIX.length);
    const [ivHex, tagHex, dataHex] = body.split(":");
    if (!ivHex || !tagHex || !dataHex) return "";
    const decipher = crypto.createDecipheriv(
      "aes-256-gcm",
      getEncryptionKey(),
      Buffer.from(ivHex, "hex")
    );
    decipher.setAuthTag(Buffer.from(tagHex, "hex"));
    const decrypted = Buffer.concat([
      decipher.update(Buffer.from(dataHex, "hex")),
      decipher.final()
    ]);
    return decrypted.toString("utf8");
  } catch {
    return "";
  }
}

export function maskSecretValue(value?: string): string {
  return value && value.length > 0 ? MASKED_SECRET : "";
}

// --- Outbound URL Safety & Private-Network Blocking ---

function isPrivateOrLoopbackIp(ip: string): boolean {
  const normalized = ip.toLowerCase().trim();

  // Handle IPv4-mapped IPv6 (e.g., ::ffff:127.0.0.1)
  if (normalized.startsWith("::ffff:")) {
    return isPrivateOrLoopbackIp(normalized.slice(7));
  }

  if (net.isIPv4(normalized)) {
    const octets = normalized.split(".").map(Number);
    if (octets.length !== 4 || octets.some((n) => Number.isNaN(n) || n < 0 || n > 255)) {
      return true;
    }
    const [a, b] = octets;
    if (a === 0) return true; // 0.0.0.0/8
    if (a === 10) return true; // 10.0.0.0/8
    if (a === 127) return true; // 127.0.0.0/8
    if (a === 169 && b === 254) return true; // 169.254.0.0/16 link-local / cloud metadata
    if (a === 172 && b >= 16 && b <= 31) return true; // 172.16.0.0/12
    if (a === 192 && b === 168) return true; // 192.168.0.0/16
    if (a === 100 && b >= 64 && b <= 127) return true; // 100.64.0.0/10 CGNAT
    if (a >= 224) return true; // Multicast & reserved
    return false;
  }

  if (net.isIPv6(normalized)) {
    if (
      normalized === "::" ||
      normalized === "::1" ||
      normalized.startsWith("fc") ||
      normalized.startsWith("fd") ||
      normalized.startsWith("fe8") ||
      normalized.startsWith("fe9") ||
      normalized.startsWith("fea") ||
      normalized.startsWith("feb") ||
      normalized.startsWith("ff")
    ) {
      return true;
    }
    return false;
  }

  return true;
}

export async function assertSafeExternalUrl(rawUrl: string): Promise<URL> {
  let parsed: URL;
  try {
    parsed = new URL(rawUrl);
  } catch {
    throw new Error("Ungültige Ziel-URL.");
  }

  if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
    throw new Error("Nur HTTP- und HTTPS-URLs sind zulässig.");
  }

  const host = parsed.hostname.toLowerCase();
  const allowedHostsEnv = (process.env.ALLOWED_EXTERNAL_HOSTS || "")
    .split(",")
    .map((h) => h.trim().toLowerCase())
    .filter(Boolean);

  if (allowedHostsEnv.length > 0) {
    const isAllowed = allowedHostsEnv.some(
      (pattern) => host === pattern || host.endsWith(`.${pattern}`)
    );
    if (!isAllowed) {
      throw new Error(`Host "${host}" ist nicht in der erlaubten Host-Liste enthalten.`);
    }
  }

  const allowPrivate = process.env.ALLOW_PRIVATE_NETWORK_FETCH === "true";
  if (allowPrivate) {
    return parsed;
  }

  if (
    host === "localhost" ||
    host.endsWith(".localhost") ||
    host.endsWith(".local") ||
    host.endsWith(".internal") ||
    host === "metadata.google.internal"
  ) {
    throw new Error("Zugriff auf lokale oder interne Hosts ist blockiert.");
  }

  if (net.isIP(host)) {
    if (isPrivateOrLoopbackIp(host)) {
      throw new Error("Zugriff auf private oder Loopback-IP-Adressen ist blockiert.");
    }
    return parsed;
  }

  try {
    const records = await dns.promises.lookup(host, { all: true });
    if (!records || records.length === 0) {
      throw new Error("Ziel-Host konnte nicht aufgelöst werden.");
    }
    for (const rec of records) {
      if (isPrivateOrLoopbackIp(rec.address)) {
        throw new Error("Ziel-Host verweist auf eine blockierte interne IP-Adresse.");
      }
    }
  } catch (err: any) {
    if (err?.message?.includes("blockiert")) throw err;
    throw new Error(`Host-Auflösung fehlgeschlagen: ${err?.message || host}`);
  }

  return parsed;
}

// --- Path Confinement & Safe Filename ---

export function resolveConfinedPath(baseDir: string, fileName: string): string {
  const normalizedBase = path.resolve(baseDir);
  const resolved = path.resolve(normalizedBase, fileName);
  if (!resolved.startsWith(normalizedBase + path.sep)) {
    throw new Error("Ungültiger Dateipfad außerhalb des erlaubten Verzeichnisses.");
  }
  return resolved;
}

export function sanitizeDownloadFilename(rawName?: string): string {
  const base = path.basename(String(rawName || "backup.json"));
  const cleaned = base.replace(/[^a-zA-Z0-9._-]/g, "_").slice(0, 120);
  return cleaned || "backup.json";
}

// --- Express Auth Middlewares ---

export function extractAuthUser(req: Request): AuthTokenPayload | null {
  const authHeader = req.headers.authorization;
  if (!authHeader || typeof authHeader !== "string") return null;
  if (!authHeader.startsWith("Bearer ")) return null;
  const token = authHeader.slice(7).trim();
  return verifyJwt(token);
}

export function attachOptionalAuth(req: AuthenticatedRequest, _res: Response, next: NextFunction): void {
  const user = extractAuthUser(req);
  if (user) {
    req.authUser = user;
  }
  next();
}

export function requireAuth(req: AuthenticatedRequest, res: Response, next: NextFunction): void {
  const user = extractAuthUser(req);
  if (!user) {
    res.status(401).json({
      error: "Authentifizierung erforderlich. Bitte melden Sie sich an.",
      code: "AUTH_REQUIRED"
    });
    return;
  }
  req.authUser = user;
  next();
}

export function requireAdmin(req: AuthenticatedRequest, res: Response, next: NextFunction): void {
  const user = extractAuthUser(req);
  if (!user) {
    res.status(401).json({
      error: "Authentifizierung erforderlich.",
      code: "AUTH_REQUIRED"
    });
    return;
  }
  if (user.role !== "ADMIN") {
    res.status(403).json({
      error: "Aktion verweigert: Administrator-Berechtigung erforderlich.",
      code: "ADMIN_REQUIRED"
    });
    return;
  }
  req.authUser = user;
  next();
}
