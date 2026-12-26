# BigO-Check

BigO-Check is a React, Vite, and TypeScript DSA analysis workspace. The landing page leads into a browser-based code editor and six analysis views. Analysis currently uses local mock data; there is no live AI service or API key configured.

## Run locally

Requires a current Node.js LTS release.

```sh
npm ci
npm run dev
```

Open the local URL printed by Vite (normally `http://localhost:5173`).

## Build and preview

```sh
npm run build
npm run preview
```

The build command runs the TypeScript check before creating the production site in `dist/`. There is no separate automated test script in the current project.

## Workspace features

The landing page's **Write / analyze code** action opens the workspace without a page reload or added routing dependency. The editor, selected feature, analysis, and history remain in the existing React app state while moving between the home and workspace views.

The six feature cards reuse the current analysis modules and mock response:

- **Bug detection** — local syntax parsing plus the fixture's finding list.
- **Code optimizer** — the fixture's recommended and alternative solutions.
- **Complexity analyzer** — time/space estimates and reasoning from the fixture.
- **Flowchart generator** — renders the fixture flow as Mermaid and supports SVG export.
- **DSA concept tutor** — expands the fixture's concept explanations.
- **Interview radar** — presents the fixture's interview pitch, follow-up questions, and edge cases.

The analyzer only returns its fixture for the matching Python Two Sum sample. Other submissions receive an explicit unsupported response and are not presented with unrelated analysis. There is no live AI service configured, so the app does not currently analyze arbitrary code. `src/lib/api.ts` is the intended integration point for a future server-side API. Do not put provider keys in the browser app.

History is saved in browser local storage. The editor supports Python and C++, loading samples, clipboard actions, clearing code, syntax highlighting, and navigating from findings to marked lines.

## Project map

```text
src/
  App.tsx                    App state, landing/workspace views, feature selection
  components/
    LandingPage.tsx          Marketing landing page and DSA-inspired hero
    CodeInput.tsx            Monaco editor and problem context
    HistoryDrawer.tsx        Local analysis history
    tabs/                    Existing analysis result modules
  lib/
    api.ts                   Mock analysis and concept explainer
    history.ts               Local-storage history persistence
    syntaxCheck.ts           Local Python/C++ parser checks
    toMermaid.ts             Flowchart validation and Mermaid conversion
  mocks/analysis.json        Sample analysis and concept fixture
shared/types.ts              Shared app and analysis types
```

## Deploy

This is a static Vite app and can be deployed to GitHub Pages or Vercel. For Vercel, import the repository, select the Vite preset, use `npm run build` as the build command, and `dist` as the output directory. No environment variables or API secrets are needed for the current mock-only version.
