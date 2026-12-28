# BigO-Check

BigO-Check is a React, Vite, and TypeScript DSA solution analyzer. It includes a problem-specific catalog for Two Sum, Valid Parentheses, Binary Search, and Maximum Subarray, with statements, constraints, canonical C++/Python/Java solutions, complexity expectations, learning notes, and test cases. The analysis views use Gemini for code feedback; catalog reference solutions remain sourced from the problem data.

## Run locally

Requires Node.js 20.19+.

```sh
npm ci
```

To enable live analysis locally, create a root `.env` file (you can copy `.env.example`) and set `GEMINI_API_KEY` to a Google AI Studio API key:

```dotenv
GEMINI_API_KEY=your-real-key
GEMINI_MODEL=gemini-helium
```

Restart `npm run dev` after changing environment values. Vite reads Gemini variables from the root `.env` for server use; only `VITE_`-prefixed values are eligible for client exposure, and the provider key must never use that prefix. `.env` and `.env.local` are ignored by Git. For actual code execution, also configure `JUDGE0_URL` to a trusted Judge0 instance; `JUDGE0_API_KEY` is optional for instances that require authentication.

```sh
npm run dev
```

Open the URL Vite prints (normally `http://localhost:5173`). Vite's local middleware forwards `/api/analyze` and `/api/test` to the server handlers used by Vercel. Without a Gemini key, analysis returns an explicit `AI_NOT_CONFIGURED` error. Without Judge0, test execution returns `SANDBOX_NOT_CONFIGURED`; the application never fakes execution results.

## Build and preview

```sh
npm run build
npm run preview
```

The build runs TypeScript validation, including the API handler, before creating the frontend in `dist/`.

## Vercel deployment

1. Import the repository into Vercel and keep the project root at the repository root.
2. Select the Vite framework preset, with `npm run build` as the build command and `dist` as the output directory.
3. In **Project Settings → Environment Variables**, add:
   - `GEMINI_API_KEY` — required; create it in Google AI Studio and add it as a secret in Vercel. Name it exactly `GEMINI_API_KEY` (no `VITE_` prefix).
   - `GEMINI_MODEL` — optional; defaults to `gemini-helium`. Use a Gemini API model available to your Google project that supports structured JSON output.
   - `JUDGE0_URL` — optional; base URL of your trusted Judge0 execution service. Use HTTPS except for localhost during development.
   - `JUDGE0_API_KEY` — optional; server-side Judge0 `X-Auth-Token` for an authenticated instance.
4. Choose the deployment environments that need the variables (Production, Preview, and/or Development), save, and redeploy. Vercel injects `GEMINI_API_KEY` into the server function as `process.env.GEMINI_API_KEY`; do not add it as a client-side `VITE_` variable.
5. After deployment, test `https://<your-domain>/api/analyze`, configure Judge0 if you want execution, and try catalog problems in C++, Python, and Java.

The Vercel function is `api/analyze.ts`; it uses the standard Request/Response handler and has a 60-second maximum duration. No separate backend hosting or Vercel configuration file is required. The model provider may incur usage charges; configure usage limits in Google AI Studio and protect the deployed endpoint appropriately.

## Analysis behavior and limits

- The endpoint accepts the actual editor snapshot: `code`, `language` (`cpp`, `python`, or `java`), and optional `problem`/catalog `problemId`.
- One structured model result powers Bug Detection, Code Optimizer, Complexity Analyzer, Flowchart Generator, DSA Concept Tutor, and Interview Radar. Switching features does not trigger a new request or discard the submitted code.
- The server checks request sizes, input fields, the provider response schema, source line references, and flowchart structure. Provider/configuration failures are returned as visible errors; they are not replaced with sample analysis.
- The Gemini key is read only from server environment variables. Do not commit keys or expose them through frontend variables.
- The endpoint has request-size and timeout limits, but does not implement user authentication or distributed rate limiting. Before opening it to broad public use, configure Google AI usage limits and an appropriate Vercel Firewall/rate-limit rule.
- The `/api/test` endpoint sends submitted source code to the configured Judge0 instance once for each selected problem case. Use a trusted, isolated Judge0 deployment with network access disabled, resource limits enabled, and public endpoint rate limiting. The API enforces per-run CPU, wall-time, memory, and output limits; it does not execute untrusted code inside the web server.
- Catalog test cases use the documented stdin/stdout formats. The catalog code follows those formats; function-only submissions (for example, an online judge `Solution` class without a `main`) need a compatible wrapper before they can run here.
- Changing the selected problem statement manually switches the editor to a custom problem and disables catalog execution/reference expectations until a catalog problem is selected again.
- The catalog currently includes four maintained problems. Add more entries to `shared/problems.ts`; each problem record owns its three-language reference programs, expected complexity, explanation, edge cases, and test inputs/outputs.
- Java submissions receive AI analysis and sandbox execution; browser-side syntax highlighting is enabled, but the local Lezer syntax parser only checks C++ and Python.
- The sample editor snippets are examples, not analysis fixtures. The old `src/mocks/analysis.json` file remains in the source tree for reference but is not imported by the production analysis path.
- AI-generated code analysis can be mistaken; review recommendations and code before relying on them.
- History remains in browser local storage. The existing syntax parser can add local syntax findings after the server response.

## Project map

```text
api/
  analyze.ts                  Vercel analysis function entry point
  test.ts                     Vercel Judge0 test function entry point
server/
  analyze.ts                  Input validation, Gemini request, output validation
  execute.ts                  Judge0 sandbox runner and test result validation
shared/
  analysisSchema.ts           Shared request and analysis result schemas/types
  problems.ts                 Problem statements, solutions, expectations, and test cases
  types.ts                    App response and history types
src/
  App.tsx                     Landing/workspace state and feature selection
  components/
    LandingPage.tsx           Landing page
    CodeInput.tsx             Editor, language selector, and problem context
    tabs/                     Six analysis result views
  lib/
    api.ts                    Browser client for POST /api/analyze
    toMermaid.ts              Flowchart validation and rendering
    history.ts                Local-storage history persistence
  mocks/
    samples.ts                Editor sample snippets only
vite.config.ts                Vite dev adapter for the server analysis handler
```
