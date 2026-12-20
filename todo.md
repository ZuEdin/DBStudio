# DB Studio Pro – Master Roadmap & Entwicklungs-TODO (100% Gold Master)

> **Funktionsumfang (Feature-Roadmap):** 100% der Basis- & Erweiterungsmodule implementiert  
> **Aktueller Fokus (v1.0 Production-Hardening):** Sicherheit, Persistenz, Performance, UX & Automatisierte Tests  
> **Ziel:** Echter Enterprise Gold Master Status (ohne Simulationen & mit stabiler Produktiv-Architektur)

---

## 📊 Modul-Status & Reifegrad-Matrix

| Nr. | Modul / Bereich | Ist-Status | Ziel | Priorität |
|:---:|:---|:---:|:---:|:---:|
| 1 | **Local Bridge Daemon & Desktop Suite** | 100% | 100% | 🟢 Abgeschlossen |
| 2 | **Visuelle Workflow- & Automatisierungs-Engine (BPMN)** | 100% | 100% | 🟢 Abgeschlossen |
| 3 | **Offline-Sync & Outbox-Pattern** | 100% | 100% | 🟢 Abgeschlossen |
| 4 | **Berichts- & Druck-Engine (Banded Reports)** | 100% | 100% | 🟢 Abgeschlossen |
| 5 | **GAEB DA XML & DATANORM 5.0** | 100% | 100% | 🟢 Abgeschlossen |
| 6 | **ZUGFeRD 2.2 & E-Rechnungen (EN 16931)** | 100% | 100% | 🟢 Abgeschlossen |
| 7 | **Visueller QBE SQL Abfrage-Designer** | 100% | 100% | 🟢 Abgeschlossen |
| 8 | **Code-Generierungs-Engine & Desktop-Build** | 100% | 100% | 🟢 Abgeschlossen |
| 9 | **Formular-Studio & Subforms** | 100% | 100% | 🟢 Abgeschlossen |
| 10 | **In-Browser Tabellen- & Schema-Designer** | 100% | 100% | 🟢 Abgeschlossen |

---

## 🛠️ Detaillierte Aufgabenliste nach Modulen

### 1. 🔌 Local Bridge Daemon & Desktop Suite (100% ✅ Abgeschlossen)
- [x] **Auto-Reconnect & Heartbeat:**
  - WebSocket-Verbindung mit exponentiellem Backoff bei Verbindungsunterbrechung (1s, 2s, 4s, 8s, max 15s).
  - Automatisches Health-Check Ping/Pong alle 5 Sekunden mit visueller Latenzanzeige (ms) und Verbindungsampel im UI.
- [x] **MDB / ACCDB File-Locking Schutz:**
  - Erkennung von `.ldb` / `.laccdb` Sperrdateien bei paralleler Nutzung von MS Access.
  - Saubere Dialogmeldung statt unkontrolliertem Prozessabbruch bei Lese-/Schreibkonflikten mit Ausweichoption.
- [x] **Direct-Query Passthrough & Desktop-Aufarbeitung:**
  - Aufarbeitung der `bridge-app` (Tauri Suite, OLEDB/ACE-Transpilation, SQL-Dumps, SQLite-Sync).
  - Sicheres Escaping von Access-spezifischen Schlüsselwörtern und Streaming-Transpilation.

---

### 2. ⚡ Workflow- & Automatisierungs-Engine (100% ✅ Abgeschlossen)
- [x] **Ausführungs-Historie & Run-Logs:**
  - Persistentes Protokollieren aller Flow-Ausführungen mit Zeitstempeln, Dauer und Status (Success / Failed).
  - Detailansicht für jeden Knoten mit Input- und Output-Payloads zur Fehleranalyse.
  - JSON-Export aller Logs und Filter nach Status.
- [x] **Zeitgesteuerte Cron-Trigger:**
  - Implementierung von Cron-Intervallen (z. B. nächtlicher Datenabgleich, automatischer Rechnungs-Export am 1. des Monats).
  - Übersicht aller anstehenden geplanten Aufgaben im Scheduler-Tab mit Berechnung des nächsten Ausführungszeitpunkts.
  - Direkte manuelle Trigger-Ausführung mit Live-Persistierung im Store.
- [x] **Visueller Step-by-Step Debugger:**
  - Breakpoints auf Flow-Knoten per Klick oder Eigenschafts-Panel setzen.
  - Einzelschritt-Ausführung (Step Over) mit Live-Inspektion und Live-Modifikation der Variablen-Zustände im Editor.
  - Pause/Resume-Steuerung mit optischer Highlighting-Anzeige auf der Canvas-Arbeitsfläche.

---

### 3. 🔄 Offline-Sync & Outbox-Pattern (100% ✅ Abgeschlossen)
- [x] **Background Sync API Integration:**
  - Automatisches Leeren der IndexedDB-Outbox via Service Worker bei wiederkehrender Netzwerkverbindung.
- [x] **Payload-Kompression:**
  - Brotli/Gzip-Kompression für Offline-Pakete (z. B. Baustellenfotos, PDF-Dokumente) vor der Übertragung.
- [x] **CRDT-Konfliktbereinigung auf Feldebene:**
  - Automatisches Mergen geänderter Datensätze ohne Benutzerdialog, wenn unterschiedliche Spalten modifiziert wurden.

---

### 4. 🖨️ Berichts- & Druck-Engine (100% ✅ Abgeschlossen)
- [x] **Mehrseitige Gruppen-Umbruchsregeln:**
  - Striktes „Zusammenhalten“ (*KeepTogether*) von Tabellenzeilen, Unterberichten und Gruppenabschlüssen über Seitenränder hinweg.
  - Konfigurierbares „Auf neuer Seite beginnen“ für Hauptkategorien und Kostenstellen.
- [x] **ESC/POS Thermo-Bondrucker Integration:**
  - Natives Senden von Raw-ESC/POS-Steuerzeichen an 58mm und 80mm Thermo-Drucker (USB, Web Serial, Bluetooth & Netzwerk).
- [x] **Vektorgrafik-Einbettung (SVG) in PDF/A:**
  - Skalierbare Firmenlogos und Vektorsignaturen ohne Raster-Verluste direkt im PDF/A-3b Dokument einbetten.

---

### 5. 🏗️ GAEB DA XML & DATANORM (100% ✅ Abgeschlossen)
- [x] **Strukturierter GAEB XML 3.3 Re-Export:**
  - Erzeugung valider GAEB XML-Dateien für Phase **X83** (Angebotsaufforderung) und **X84** (Angebotsabgabe).
  - Schema-Validierung gegen offizielle GAEB DA XML 3.3 XSD-Schemata.
- [x] **DATANORM 5.0 Rabattstaffel-Matrix:**
  - Automatische Verrechnung von 10-stufigen Warengruppen-Rabatten und Teuerungszuschlägen in der Positionskalkulation.

---

### 6. 💼 ZUGFeRD 2.2 & E-Rechnungen (100% ✅ Abgeschlossen)
- [x] **Erweiterte EN 16931 Validierungsregeln:**
  - Ergänzung branchenspezifischer Schematron-Regeln für Bauleistungen (z. B. §13b UStG Steuerschuldnerschaft des Leistungsempfängers).
  - Automatische Überprüfung der Leitweg-ID für B2G-Portale (ZRE / OZG-RE).

---

### 7. 🖥️ DevOps, Desktop-Build & Code-Generierung (100% ✅ Abgeschlossen)
- [x] **1-Klick Tauri 2.0 / Electron Package:**
  - Generierung sofort ausführbarer Windows `.exe` / `.msi` Installer und macOS `.dmg` Bundles ohne Terminal-Befehle (`DesktopPackageModal.tsx` & Generator).
- [x] **Erweiterte C# .NET 10 & Entity Framework Core Generierung:**
  - Automatische Erstellung von Migrations-Klassen (`DbContext`, Fluent API Mappings, FluentValidation und Seed-Dateien).

---

### 8. 📝 Formular-Studio & Tabellen-Designer (100% ✅ Abgeschlossen)
- [x] **Echtzeit-Regex-Validierungsregeln:**
  - Benutzerdefinierte Validierungsausdrücke für Eingabefelder mit sofortigem Inline-Feedback im Formular.
- [x] **Automatische Normalisierungs-Empfehlungen (3NF):**
  - Assistent erkennt redundante Datenfelder und schlägt automatische Tabellen-Splits mit 1:n-Fremdschlüsseln vor.

---

## 🚀 9. Agency & Headless CMS Multi-Generator Suite (Geplante Erweiterung)

> **Fokus:** Enterprise-Agentur-Fähigkeit, Headless-CMS Anbindung, schlüsselfertige Admin-Panels & White-Label Dokumentation für Kundenübergaben.

### 9.1. 🏛️ Headless CMS & WordPress Full-Stack Generatoren
- [x] **Strapi v5 & Directus Schema Engine:**
  - 1-Klick Export von Tabellenschemata in native Strapi v5 `schema.json` Content-Types und Directus API Collections.
  - Generierung von Relationen, Validierungsregeln und RBAC-Rollenberechtigungen.
- [x] **WordPress & ACF Pro (Advanced Custom Fields) Suite:**
  - Generierung von `acf-json` Feldgruppen-Definitionen für nahtlosen Import in WordPress.
  - Automatisches Scaffolding von Custom Gutenberg-Blöcken (React + PHP Server-Side Rendering) für Tabellen und Erfassungsformulare.
  - CPT (Custom Post Type) Registrierung mit REST-API-fähigen Endpunkten.
- [x] **Nextcloud OCP App & Ecosystem:**
  - Weiterer Ausbau des OCP REST API Generators für Nextcloud 28-30 Apps (`apps/` Verzeichnis Archiv).

### 9.2. 🎛️ Modern Admin-Panel & Dashboard Frameworks
- [x] **Laravel Filament v3 Resource Generator:**
  - Generierung fertiger Filament v3 `Resource`-, `Pages`- und `Form`-Klassen inkl. Tabellen-Filtern, Bulk-Actions und Formular-Validierungen.
- [x] **Next.js 15 & Refine Admin-Panel Boilerplate:**
  - Generierung von Next.js App-Router Dashboards mit Server Actions, TanStack Table v8, Zod-Validierung und Tailwind CSS.
- [x] **Supabase & PocketBase Bootstrap:**
  - Erstellung von Supabase SQL Migrationen inkl. Row-Level Security (RLS) Policies und typisierten TypeScript-Clients.

### 9.3. 💼 Agentur-Kollaboration & Kunden-Übergabe Tools
- [x] **White-Label Kunden-Dokumentation (PDF & Interaktives HTML):**
  - Automatisch generiertes, CI-konformes Datenmodell-Handbuch mit interaktivem ER-Diagramm, Datenlexikon und API-Endpoints für den Endkunden.
- [x] **Kunden-Abnahme-Modus (Client Read-Only Preview):**
  - Sicherer Präsentationsmodus für Agenturkunden zur Vorab-Freigabe und Kommentierung des Datenmodells.
- [x] **OpenAPI 3.1 & Postman Collection Exporter:**
  - Schlüsselfertige `swagger.json` und Postman Collection mit parametrisierten Mock-Requests für externe Agentur-Teams.
- [x] **Intelligenter CSV/Excel-Migration Wizard:**
  - Automatische Erkennung und Normalisierung unstrukturierter Kunden-Tabellen (Split von Adressen/Namen, Dublettenprüfung).

---

## 📐 Menüband-Reorganisation: „Bereitstellung & Generatoren“

Um das Menüband übersichtlich, aufgeräumt und auch bei vielen Generatoren skalierbar zu halten, wird die Registerkarte **„Bereitstellung & Generator“** in logische Dropdown-Zentren gegliedert:

1. **Gruppe 1: Ziel-Konfiguration & Live-Status**
   - Aktive Konfiguration (Stack-Übersicht: DB, API, Frontend, Port) & Bridge-Status.
2. **Gruppe 2: CMS & Ecosystems (Dropdown-Hub)**
   - 📦 **WordPress Suite**: Plugin Generator, ACF Pro JSON, Gutenberg Blöcke, Shortcodes
   - ☁️ **Nextcloud Suite**: OCP App Generator, REST Controller, App ZIP
   - 🚀 **Headless CMS Hub**: Strapi v5 Schemas, Directus Collections, Supabase
3. **Gruppe 3: Admin & Dashboard-Frameworks (Dropdown-Hub)**
   - 🐘 **Laravel Filament v3**: Resource & Table Generator
   - ⚛️ **Next.js 15 & Refine**: Modern Dashboard Boilerplate
4. **Gruppe 4: Cloud, DevOps & API (Dropdown-Hub)**
   - 🐳 **Docker & CI/CD**: Docker Compose, GitHub/GitLab Actions
   - 🌐 **API & Mocking**: OpenAPI 3.1, Postman Collections, Live Mock Server
   - ⚡ **Automatisierung**: n8n / Zapier Workflow Bridge, Webhook Ingestion Hub
5. **Gruppe 5: Export & Desktop-Build (Dropdown-Hub)**
   - 💻 **Desktop Wrapper**: Tauri 2.0 / Electron (.msi, .exe, .dmg)
   - ⚙️ **Backend & EF Core**: .NET 10 EF Core, Node.js, Python FastAPI, PHP
   - 📦 **Projekt ZIP**: Komplettes Projektpaket exportieren

---

## 🎯 10. Detaillierte Verbesserungs- & Production-Readiness ToDo-Liste (v1.0 Gold)

Priorisierte Aufgabenliste für den Sprung von der funktionsstarken Beta zu einer produktionsreifen, schnellen und wartbaren Enterprise-Plattform.

### 🔴 P0 – Sicherheit, Authentifizierung & echte Backend-Persistenz ✅ Abgeschlossen
- [x] **Echtes Passwort-Hashing & signierte JWTs (`server/security.ts`, `server/authRoutes.ts`, `stores/useAuthStore.ts`):**
  - [x] Klartext-Passwortvergleich durch `scrypt` (16-Byte Salt) + `timingSafeEqual` ersetzt; Mindestlänge 8 Zeichen bei Registrierung & Admin-Setup.
  - [x] Unsignierte Base64-Tokens durch signierte HS256-JWTs (inkl. Ablaufprüfung, `Authorization: Bearer` nur im Speicher statt `localStorage`/`sessionStorage`) ersetzt.
  - [x] Passwortlosen Hardcoded-Admin-Fallback & Auto-Login entfernt; abgesicherter `.env`-Admin (`ADMIN_EMAIL`/`ADMIN_PASSCODE`) sowie einmaliges Erst-Einrichtungs-Setup (`POST /api/auth/setup-admin`) im Login-UI integriert.
- [x] **API-Auth-Middleware & Secrets-Schutz (`server.ts`, `server/*Routes.ts`, `server/utils.ts`):**
  - [x] Zentrale Express Auth- & Rollen-Middleware (`requireAuth` / `requireAdmin`) für alle sensiblen `/api/*`-Routen (Projekte, Team, Chat, DB-Introspection/DDL, Deploy, Mailer, Backup, Reports, AI, API-Configs) aktiviert.
  - [x] Gespeicherte API-Keys, Bearer-Tokens und Passwörter mit AES-256-GCM verschlüsselt (`SECRETS_ENCRYPTION_KEY`) und in API-Antworten maskiert; DB-Passwörter werden bei Introspection nicht im Klartext gespeichert.
  - [x] Ziel-URL-Prüfung gegen interne/private Netze (inkl. DNS-Auflösung, `redirect: "manual"`, konfigurierbar über `ALLOWED_EXTERNAL_HOSTS` / `ALLOW_PRIVATE_NETWORK_FETCH`) sowie Pfad- & Dateinamen-Bereinigung ergänzt.
- [x] **Persistenter Server-Speicher statt RAM-State (`server/persistence.ts`, `server/state.ts`, `server/projectRoutes.ts`, `server/dbRoutes.ts`):**
  - [x] Server-Zustand (`claimedAdmin`, `registeredUsers` nur Hashes, `teamProjects`, `teamMembers`, `chatMessages`, `serverProjectsStore`, `isAdConfigured`, `sqlSyncHistoryLogs`) wird atomar in `data/server_store.json` persistiert und beim Serverstart wiederhergestellt.

### 🟠 P1 – Performance, Stabilität & Absturzsicherheit (Frontend Quick-Wins) ✅ Abgeschlossen
- [x] **Code-Splitting & Lazy Loading (`components/ModalLayer.tsx`, `components/ViewRouter.tsx`, `vite.config.ts`):**
  - [x] Alle 58 Feature-Modals (`components/modals/lazyModals.ts`) und alle 36 Views (`components/lazyViews.ts`) auf `React.lazy()` + `<Suspense>` (`LazyFallback.tsx`) umgestellt.
  - [x] `manualChunks` in `vite.config.ts` für schwere Pakete (`monaco-editor`, `recharts`, `jspdf`, `xlsx`, `@faker-js/faker`, `@xyflow/react`, `sql.js`, `mdb-reader`, `jszip`, `lucide-react`, `react-markdown`, `i18next`) konfiguriert.
  - [x] Bundle-Split verifiziert: 127 separate JS-Chunks (u. a. `vendor-faker` 2,3 MB, `vendor-charts` 450 KB, `vendor-xlsx` 415 KB, `vendor-pdf` 389 KB sowie alle Designer-Views ausgelagert; optionaler Follow-up: statische Projekt-Templates dynamisch nachladen).
- [x] **Error Boundaries & Notfall-Recovery (`components/common/ErrorBoundary.tsx`, `App.tsx`, `components/Workspace.tsx`):**
  - [x] Wiederverwendbare `ErrorBoundary`-Komponente erstellt und um `ViewRouter`, `ModalLayer`, `AccessBackstageView` und `ChatPanel` gelegt.
  - [x] Fallback-UI mit „Ansicht neu laden“, „Zum Dashboard“, Fehlerdetails-Kopie und **1-Klick Projekt-Notfall-Export (`.dbsp`)** gegen Datenverlust.
- [x] **Zustand Re-Render-Optimierung (`Workspace.tsx`, `ModalLayer.tsx`, `Ribbon.tsx`, `AppHeader.tsx`, `Sidebar.tsx`, `App.tsx`):**
  - [x] Ungesteuerte Voll-Subscriptions (`useProjectStore()`, `useUIStore()`, `useBridgeStore()`, `useAuthStore()`) durch gezielte `useShallow`-Selektoren ersetzt.

### 🟡 P2 – UX-Upgrade, Multi-Tab Workflow & Fokus-Profile ✅ Abgeschlossen
- [x] **Echter Multi-Tab Workspace (`stores/useWorkspaceTabsStore.ts`, `components/Workspace.tsx`, `components/workspace/WorkspaceTabBar.tsx`, `components/workspace/SplitViewPane.tsx`):**
  - [x] Mehrere gleichzeitig geöffnete Objekt-Tabs (Tabellen, Abfragen, Formulare, Berichte, Pages, Workflows, Werkzeuge) inkl. Dirty-Indikator (`*`), Drag-&-Drop-Sortierung, Mittelklick- & Kontextmenü-Schließen (`Andere schließen`, `Alle schließen`) sowie `Alt+W` / `Strg+W`.
  - [x] Optionaler **Split-View Modus** (`Strg+\`) mit Side-by-Side `ViewRouter`, Tab-Auswahl im rechten Bereich, Ansichten-Tausch und eigener Error Boundary.
- [x] **Globale Keyboard-Shortcuts & Power-Command-Palette (`hooks/useGlobalShortcuts.ts`, `components/CommandPalette.tsx`, `components/StatusBar.tsx`):**
  - [x] Zentraler Shortcut-Handler für `Strg+K` (Suche), `Strg+S` (Speichern), `Strg+Z` / `Strg+Y` (Undo/Redo), `Alt+W` / `Strg+W` (Tab schließen), `Strg+\` (Split-View), `Alt+1..9` (Tab-Sprung) mit sauberem Input-/Monaco-Editor-Guard und synchronisiertem Hotkeys-Modal.
  - [x] `CommandPalette` um **geöffnete Tabs, Pages, Workflows, Diagramme, Ribbon-Befehle, Code-Generatoren, schnelle Modal-Sprünge und Arbeitsprofile** inkl. Kategorie-Filter & Dark-Mode erweitert.
- [x] **Arbeitsprofile gegen Feature-Überfrachtung (`components/ribbon/WorkspaceProfileSwitcher.tsx`, `components/Ribbon.tsx`, `stores/useWorkspaceTabsStore.ts`):**
  - [x] Persistenter Profil-Umschalter im Ribbon (und über die Command Palette): **Standard (Access-Ersatz)**, **Bau & Handwerk (GAEB/DATANORM/ZUGFeRD)**, **Agentur & Full-Stack (CMS/Code-Gen)** und **Alle Tools**.
  - [x] Ribbon-Tabs dynamisch nach gewähltem Profil gefiltert inkl. automatischem Fallback auf `Start`, wenn der aktive Tab ausgeblendet wird.
- [x] **Konsistente Mehrsprachigkeit (i18n) (`locales/shellTranslations.ts`, `locales/resources.ts`, `Ribbon.tsx`, `Sidebar.tsx`, `StatusBar.tsx`, `Workspace.tsx`, `AppHeader.tsx`):**
  - [x] Hartcodierte deutsche Texte in zentralen Shell-Komponenten vollständig in konsistente `de`/`en` `t(...)`-Keys überführt.

### 🔵 P3 – Echte Dienste statt Simulationen, Tests & Code-Wartbarkeit
- [ ] **Automatisierte Test-Suite aufbauen (`package.json`, `vitest.config.ts`, `tests/`):**
  - [x] `vitest`, `@testing-library/react` und `jsdom` installiert, `vitest.config.ts` angelegt sowie `npm run test` / `npm run test:watch` ergänzt.
  - [x] Unit-Tests für kritische Kernlogik geschrieben (33 grüne Tests in 4 Suiten):
    - [x] `tests/formulaEngine.test.ts`: `utils/formulaEvaluator.ts` & `features/pages/utils/expressionEngine.ts` (Formeln, Subtable-Aggregate, Datumslogik, Bedingungen, Randfälle).
    - [x] `tests/schemaDiff.test.ts`: `features/schema-diff/` (PostgreSQL/MySQL/SQLite DDL-Diffs, Risk-Scoring, Flyway/Liquibase/ORM-Bundles & 3-Schritt SQLite-Rebuild).
    - [x] `tests/dachFormats.test.ts`: GAEB X83/X84 Parser/Exporter/Validator/EFB-221, DATANORM 4.0/5.0 Reader & 10-Stufen-Rabattmatrix sowie ZUGFeRD 2.2 / XRechnung Builder & EN 16931 / §13b UStG Validator.
    - [x] `tests/codeGenerators.test.ts`: Code-Generatoren (SQL DDL / NoSQL, .NET 10 Clean Architecture, Node.js Express, PHP PDO/MongoDB).
  - [ ] Smoke-E2E-Tests mit Playwright (Projekt anlegen -> Tabelle erstellen -> Query ausführen -> Export).
- [ ] **Simulationen durch echte Integrationen ablösen:**
  - [ ] **SMTP-Mailer (`server/mailerRoutes.ts`):** Optionale echte Zustellung via `nodemailer` (SMTP Host/Port/TLS aus `.env` oder UI-Settings) mit Demo-Fallback.
  - [ ] **Inbound Webhook Engine (`server.ts`, `features/webhooks/`):** Echter Express-Endpunkt `POST /api/webhooks/ingest/:hookId` mit HMAC-Signaturprüfung, JSON-Schema-Validierung und persistenter Event-Queue.
  - [ ] **Echtzeit-Kollaboration:** Echte WebSocket-Synchronisation (Socket.io / `ws` + Yjs) statt lokaler Cursor-Simulation.
  - [ ] **Git-Integration (`features/tools/VersionControlView.tsx`):** Echte GitHub/GitLab API-Commits & Branch-Abgleich statt reinem LocalStorage-Baum.
  - [ ] **Plattformunabhängige Access-Migration:** `mdb-reader` / WASM-Pfad für macOS/Linux/Browser neben Windows-OLEDB ausbauen.
- [ ] **Refactoring übergroßer Dateien & Design-Hygiene:**
  - [x] **Übergroße Core-Dateien modularisiert (< 350 Zeilen pro Datei):**
    - `hooks/useAppController.ts` (von ~1.840 Z. auf 344 Z. reduziert) sauber zerlegt in Sub-Hooks (`useAppLockingAndSync`, `useAppContextMenu`) und domain-spezifische Ribbon-Action-Handler (`workflowRibbonActions`, `erDiagramRibbonActions`, `tableRibbonActions`, `queryRibbonActions`, `generalRibbonActions`, `systemFormTemplates`).
    - `features/forms/FormDesignerView.tsx` (von ~1.890 Z. auf 283 Z. reduziert) sauber zerlegt in modulare Komponenten (`FormCanvasElement`, `FormToolboxSidebar`, `FormUxLogicTab`), Hook `useFormDragAndDrop` und Helfer `formLayoutUtils`.
  - [ ] Weitere Dateien > 500 Zeilen schrittweise aufteilen (`NavigationDesigner.tsx` ~1.580 Z., `WorkflowEngine.ts` ~1.060 Z., `phpGenerator.ts` ~1.010 Z.).
  - [ ] ~58 verbliebene Inline-SVGs & CSS-Gradients in `components/` und `features/` durch Icon-Library-Komponenten (`lucide-react`) und Flat-Design-Klassen ersetzen.
  - [ ] Status-Angaben zwischen `todo.md`, `features/tools/RoadmapView.tsx` und `docs/1_ARCHITECTURE_AND_ROADMAPS.md` synchron halten.
