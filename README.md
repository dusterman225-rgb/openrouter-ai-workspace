# OpenRouter AI Workspace

A web-first, desktop-ready, multi-model AI workspace. This project is designed to be developed through GitHub using free and open-source tooling.

## Included in this delivery
- React + TypeScript + Vite application
- Independent AI chat panel state
- OpenRouter model catalog API integration
- Model search and favorites
- Settings screen for entering/testing an API key
- Cloudflare Worker API proxy
- Project selector and locally autosaved workspace data
- Notes panel
- Browser panel shell (opens sites in a separate tab)
- Terminal safety placeholder (does not execute commands)
- Master JSON technical specification

## Run the frontend
Requirements: Node.js 20+ and npm.

```bash
npm install
npm run dev
```

Build:

```bash
npm run build
```

## Run the API Worker
```bash
cd worker
npm install
npx wrangler dev
```
Set the frontend API base URL to the Worker URL using a future environment configuration, or proxy `/api` through a local development server. For a single-owner deployment, configure `OPENROUTER_API_KEY` with `npx wrangler secret put OPENROUTER_API_KEY`.

## API key safety
The Settings key is held in application memory only in this initial implementation. It is cleared on page refresh. Requests send it to the configured Worker over HTTPS. Do not commit keys, put them in public frontend variables, or store them in plaintext localStorage. For a production release, add authenticated user sessions and encrypted credential storage or use the Worker secret for a single-owner deployment.

## Important implementation status
This is a broad, runnable starter foundation, not a finished production product. The current panel grid is not yet a full Dockview drag-and-drop nested docking implementation. Floating mode is represented in panel state but needs a dedicated window manager. Browser content is opened externally for safety. Terminal execution is deliberately disabled until an isolated sandbox service exists. Tauri packaging and signing are not yet configured.

See `openrouter-ai-workspace.json` for the master specification and `docs/ROADMAP.md` for the implementation sequence.
