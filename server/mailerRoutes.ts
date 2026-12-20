import { Router } from "express";
import crypto from "crypto";
import fs from "fs";
import { SENT_EMAILS_FILE } from "./utils";
import { requireAuth, sanitizeDownloadFilename } from "./security";

export const mailerRouter = Router();
mailerRouter.use(requireAuth);

// Get all simulated sent emails
mailerRouter.get("/sent", (_req, res) => {
  try {
    if (!fs.existsSync(SENT_EMAILS_FILE)) {
      res.json([]);
      return;
    }
    const content = fs.readFileSync(SENT_EMAILS_FILE, "utf-8");
    res.json(JSON.parse(content) || []);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// Send email with simulated SMTP, security SPF/DKIM validation & logging
mailerRouter.post("/send", (req, res) => {
  try {
    const { to, subject, body, attachments, objectContext } = req.body || {};

    if (!to || typeof to !== "string" || !to.includes("@") || !to.includes(".")) {
      res.status(400).json({ error: "Ungültige E-Mail-Adresse des Empfängers." });
      return;
    }

    if (!subject || typeof subject !== "string") {
      res.status(400).json({ error: "E-Mail-Betreff darf nicht leer sein." });
      return;
    }

    // Read existing emails
    let emails: any[] = [];
    if (fs.existsSync(SENT_EMAILS_FILE)) {
      try {
        emails = JSON.parse(fs.readFileSync(SENT_EMAILS_FILE, "utf-8")) || [];
      } catch {
        emails = [];
      }
    }

    // Simulate SMTP security
    const domain = to.split("@")[1];
    const mailId = "msg-" + crypto.randomBytes(8).toString("hex") + "@db-studio-pro.local";
    const timestamp = new Date().toISOString();
    const securityLog = [
      "Connecting to SMTP relay server smtp.dbstudio.local:587...",
      "Connection established. Starting STARTTLS handshake...",
      "TLS 1.3 negotiated successfully (ECDHE-RSA-AES256-GCM-SHA384).",
      `Looking up MX records for target domain: ${domain}...`,
      `Found MX record: mail.${domain} (Preference: 10).`,
      `SPF (Sender Policy Framework) aligned and validated for domain dbstudio.local.`,
      `DKIM (DomainKeys Identified Mail) signature generated & aligned.`,
      "SMTP Envelope Senders: <noreply@dbstudio.local> -> <" + to + ">",
      `Transmission accepted by remote SMTP server. Queue-ID: ${crypto.randomBytes(4).toString("hex").toUpperCase()}`
    ];

    const newEmail = {
      id: crypto.randomUUID(),
      messageId: mailId,
      to,
      from: "noreply@dbstudio.local",
      subject,
      body,
      attachments: attachments || [],
      objectContext: objectContext || null,
      timestamp,
      securityLog,
      status: "DELIVERED"
    };

    emails.unshift(newEmail);
    if (emails.length > 100) emails = emails.slice(0, 100);

    const tmpFile = `${SENT_EMAILS_FILE}.tmp`;
    fs.writeFileSync(tmpFile, JSON.stringify(emails, null, 2), { encoding: "utf-8", mode: 0o600 });
    fs.renameSync(tmpFile, SENT_EMAILS_FILE);

    res.json({
      success: true,
      messageId: mailId,
      recipient: to,
      timestamp,
      smtpLog: securityLog,
      status: "DELIVERED"
    });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// JSON backup download router endpoint (originally mounted on /api/backup/download)
export const backupRouter = Router();
backupRouter.use(requireAuth);

backupRouter.post("/download", (req, res) => {
  try {
    const { filename, content } = req.body || {};
    const safeFilename = sanitizeDownloadFilename(
      typeof filename === "string" ? filename : "backup.json"
    );
    res.setHeader("Content-Disposition", `attachment; filename="${safeFilename}"`);
    res.setHeader("Content-Type", "application/json; charset=utf-8");
    res.send(typeof content === "string" ? content : JSON.stringify(content ?? {}));
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});
