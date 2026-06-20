# VS Code Setup Guide — EquiSense AI

## 1. Open the Project

\`\`\`bash
cd equisense
code .
\`\`\`

VS Code will prompt to install recommended extensions (from `.vscode/extensions.json`) — click **Install All**.

## 2. Recommended Extensions

| Extension | Purpose |
|---|---|
| Prettier | Auto-formatting on save |
| ESLint | Linting + auto-fix |
| Tailwind CSS IntelliSense | Class autocomplete + color previews for the Cherry Cola palette |
| Error Lens | Inline error/warning display |
| Path Intellisense | Autocomplete for `@/` import paths |

## 3. Install Dependencies

\`\`\`bash
npm install
\`\`\`

## 4. Configure Environment Variables

\`\`\`bash
cp .env.local.example .env.local
\`\`\`

Open `.env.local` in VS Code and fill in:
- `FMP_API_KEY`
- `ANTHROPIC_API_KEY`

> Tip: Right-click `.env.local` → "Open Preview" is not needed; just edit directly. VS Code will NOT commit this file (it's in `.gitignore`).

## 5. Run the Dev Server

Use the integrated terminal (`` Ctrl+` ``):

\`\`\`bash
npm run dev
\`\`\`

Visit `http://localhost:3000`.

## 6. Debugging

Use the **Run and Debug** panel (`Ctrl+Shift+D`):
- **"Next.js: debug server-side"** — debug API routes and server components
- **"Next.js: debug client-side"** — debug in Chrome with breakpoints in React components

Both configs are pre-set in `.vscode/launch.json`.

## 7. Working with Codex / AI Pair Programming

This codebase is organized for clean AI-assisted editing:
- `src/types/index.ts` — single source of truth for all data shapes
- `src/lib/fmp.ts` — all financial data fetching logic
- `src/lib/anthropic.ts` — all AI generation logic (thesis, reports, chat)
- `src/components/*/[Feature]Client.tsx` — one client component per page, easy to locate and modify
- Tailwind theme tokens (`cherry-*`, `hibiscus-*`) are defined once in `tailwind.config.ts` — change colors there to re-theme the whole app

When prompting Codex/Claude/Copilot to modify this codebase, reference files by their exact path (e.g. "edit `src/components/stock/ThesisTab.tsx`") for best results.

## 8. Type Checking & Linting

\`\`\`bash
npm run type-check
npm run lint
\`\`\`

## 9. Building for Production

\`\`\`bash
npm run build
npm run start
\`\`\`
