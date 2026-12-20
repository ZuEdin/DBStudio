import { Router } from "express";
import crypto from "crypto";
import fs from "fs";
import {
  loadApiConfigs,
  saveApiConfigs,
  getCacheFilePath,
  fetchExternalApi,
  sanitizeApiConfigForClient
} from "./utils";
import {
  assertSafeExternalUrl,
  MASKED_SECRET,
  requireAuth
} from "./security";

export const apiRouter = Router();

// Proxy route to fetch public remote template/schema JSON with strict outbound URL validation
apiRouter.get("/proxy-fetch", async (req, res) => {
  try {
    const targetUrl = String(req.query.url || "").trim();
    if (!targetUrl) {
      res.status(400).json({ error: "URL query parameter is required" });
      return;
    }

    const safeUrl = await assertSafeExternalUrl(targetUrl);

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 12000);

    let response: globalThis.Response;
    try {
      response = await fetch(safeUrl.toString(), {
        signal: controller.signal,
        redirect: "manual",
        headers: {
          Accept: "application/json, text/plain, */*",
          "User-Agent": "DBStudioPro-TemplateEngine/2.5"
        }
      });
    } finally {
      clearTimeout(timeout);
    }

    if (response.status >= 300 && response.status < 400) {
      res.status(400).json({ error: "Weiterleitungen sind für den Vorlagen-Abruf nicht zulässig." });
      return;
    }

    if (!response.ok) {
      res.status(response.status).json({
        error: `Externer Server antwortete mit HTTP ${response.status}: ${response.statusText}`
      });
      return;
    }

    const data = await response.json();
    res.json(data);
  } catch (err: any) {
    const status = err?.message?.includes("blockiert") || err?.message?.includes("zulässig") ? 400 : 500;
    res.status(status).json({ error: err.message || "Fehler beim Laden der externen Vorlage" });
  }
});

// Get all registered API configurations (authenticated; secrets are masked before returning)
apiRouter.get("/", requireAuth, (_req, res) => {
  try {
    const configs = loadApiConfigs().map(sanitizeApiConfigForClient);
    res.json(configs);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// Register or update an API configuration (authenticated; secrets encrypted at rest)
apiRouter.post("/", requireAuth, async (req, res) => {
  try {
    const config = req.body;
    if (!config?.name || !config?.url) {
      res.status(400).json({ error: "Name und URL sind erforderlich." });
      return;
    }

    // Validate target URL before saving
    await assertSafeExternalUrl(String(config.url));

    const configs = loadApiConfigs();
    const existingIdx = configs.findIndex(
      (c) => c.name.toLowerCase() === String(config.name).toLowerCase()
    );
    const existing = existingIdx >= 0 ? configs[existingIdx] : null;

    const resolveSecret = (incoming: any, previous: string): string => {
      if (incoming === MASKED_SECRET) return previous || "";
      return String(incoming || "");
    };

    const newConfig = {
      id: config.id || existing?.id || crypto.randomUUID(),
      name: String(config.name),
      url: String(config.url),
      method: config.method || "GET",
      headers: config.headers || "{}",
      queryParams: config.queryParams || [],
      option: config.option || "A",
      refreshInterval: Number(config.refreshInterval || 0),
      fields: config.fields || [],
      lastSync: Date.now(),
      authType: config.authType || "none",
      authApiKeyName: config.authApiKeyName || "",
      authApiKeyValue: resolveSecret(config.authApiKeyValue, existing?.authApiKeyValue || ""),
      authApiKeyPrefix: config.authApiKeyPrefix || "",
      authApiKeyLocation: config.authApiKeyLocation || "header",
      authBearerToken: resolveSecret(config.authBearerToken, existing?.authBearerToken || ""),
      authUsername: config.authUsername || "",
      authPassword: resolveSecret(config.authPassword, existing?.authPassword || "")
    };

    if (existingIdx >= 0) {
      configs[existingIdx] = newConfig;
    } else {
      configs.push(newConfig);
    }

    saveApiConfigs(configs);

    if (newConfig.option === "B") {
      const cacheFile = getCacheFilePath(newConfig.name);
      const initialData = config.data || [];
      if (initialData.length > 0 || !fs.existsSync(cacheFile)) {
        fs.writeFileSync(cacheFile, JSON.stringify(initialData, null, 2), "utf-8");
      }
    }

    res.json({ success: true, config: sanitizeApiConfigForClient(newConfig) });
  } catch (err: any) {
    const status = err?.message?.includes("blockiert") || err?.message?.includes("zulässig") ? 400 : 500;
    res.status(status).json({ error: err.message });
  }
});

// Delete an API configuration
apiRouter.delete("/:name", requireAuth, (req, res) => {
  try {
    const name = String(req.params.name || "");
    const configs = loadApiConfigs();
    const filtered = configs.filter((c) => c.name.toLowerCase() !== name.toLowerCase());
    saveApiConfigs(filtered);

    const cacheFile = getCacheFilePath(name);
    if (fs.existsSync(cacheFile)) {
      try {
        fs.unlinkSync(cacheFile);
      } catch {
        // ignore
      }
    }
    res.json({ success: true });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// Force synchronizing / caching the API on the server
apiRouter.post("/:name/refresh", requireAuth, async (req, res) => {
  try {
    const name = String(req.params.name || "");
    const configs = loadApiConfigs();
    const config = configs.find((c) => c.name.toLowerCase() === name.toLowerCase());

    if (!config) {
      res.status(404).json({ error: "API-Konfiguration nicht gefunden." });
      return;
    }

    const rows = await fetchExternalApi(config.url, config.method, config.headers, config.queryParams, config);

    const cacheFile = getCacheFilePath(name);
    fs.writeFileSync(cacheFile, JSON.stringify(rows, null, 2), "utf-8");

    config.lastSync = Date.now();
    saveApiConfigs(configs);

    res.json({ success: true, count: rows.length, data: rows });
  } catch (err: any) {
    console.error("Refresh Error:", err);
    res.status(500).json({ error: `Synchronisierungsfehler: ${err.message}` });
  }
});

// Get data of a registered API (Option A proxies live, Option B returns cache)
apiRouter.get("/:name/data", requireAuth, async (req, res) => {
  try {
    const name = String(req.params.name || "");
    const configs = loadApiConfigs();
    const config = configs.find((c) => c.name.toLowerCase() === name.toLowerCase());

    if (!config) {
      res.status(404).json({ error: "API-Konfiguration nicht gefunden." });
      return;
    }

    if (config.option === "A") {
      const rows = await fetchExternalApi(config.url, config.method, config.headers, config.queryParams, config);
      res.json(rows);
      return;
    } else {
      const cacheFile = getCacheFilePath(name);
      if (fs.existsSync(cacheFile)) {
        const content = fs.readFileSync(cacheFile, "utf-8");
        res.json(JSON.parse(content) || []);
        return;
      } else {
        const rows = await fetchExternalApi(config.url, config.method, config.headers, config.queryParams, config);
        fs.writeFileSync(cacheFile, JSON.stringify(rows, null, 2), "utf-8");

        config.lastSync = Date.now();
        saveApiConfigs(configs);
        res.json(rows);
        return;
      }
    }
  } catch (err: any) {
    console.error("Get API Data Error:", err);
    res.status(500).json({ error: err.message });
  }
});

// Update cached data on the server
apiRouter.put("/:name/data", requireAuth, (req, res) => {
  try {
    const name = String(req.params.name || "");
    const updatedData = req.body;

    if (!Array.isArray(updatedData)) {
      res.status(400).json({ error: "Daten müssen als Array vorliegen." });
      return;
    }

    const cacheFile = getCacheFilePath(name);
    fs.writeFileSync(cacheFile, JSON.stringify(updatedData, null, 2), "utf-8");
    res.json({ success: true, count: updatedData.length });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});
