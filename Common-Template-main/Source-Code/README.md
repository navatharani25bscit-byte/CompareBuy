# CompareBuy – Legal Awareness

Web application built with **HTML, CSS, JavaScript, and React (Vite)** featuring:
- **Home** — Brand lockup, welcome overview, and core feature cards
- **Dashboard** — Live spending totals, category/monthly charts, recent purchases, and comparison history
- **Add Purchase** — Purchase details, bill & GST/discount breakdown, and receipt upload
- **My Records** — Cards/Table view with search, date/category/price filters, and View/Edit/Delete actions
- **Compare Products** — Saved purchase comparison (fair per-unit calculation & results summary) + sample marketplace offer audit
- **Legal Awareness** — Indian consumer rights (Consumer Protection Act, 2019), complaint guidance, smart shopping guides, fine-print scanner, and pre-buy checklist
- **Legal Resources** — Official Indian consumer protection portals (NCH, Consumer Protection Act 2019, e-Jagriti, Jago Grahak Jago, DoCA, NCDRC)
- **About Us / Login / Register** — Educational mission, privacy-first localStorage persistence, and connected authentication flow

## Run Locally

```powershell
cd Common-Template-main\Source-Code
npm.cmd install
npm.cmd run dev
```

Build for production:

```powershell
npm.cmd run build
npm.cmd run preview
```

## Windows Desktop App (Electron)

The React/Vite source is reused as-is; Electron loads the built `dist/` through a local server so the existing APK endpoints and localStorage data keep working.

Run the packaged app locally:

```powershell
npm.cmd run electron:dev
```

Build the Windows installer:

```powershell
npm.cmd install
npm.cmd run dist
```

The installer is created at `release\CompareBuy Setup 1.0.0.exe`. Double-click it, choose an install location, and finish the wizard. Setup creates a **CompareBuy** desktop shortcut and Start Menu entry using `build\icon.ico`. An unsigned-app warning may appear on first launch; choose **More info → Run anyway**.
