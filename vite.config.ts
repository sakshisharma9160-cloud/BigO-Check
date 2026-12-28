import { defineConfig, loadEnv, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { handleAnalyzeRequest } from './server/analyze.ts';
import { handleExecuteRequest } from './server/execute.ts';

function localAnalysisApi(): Plugin {
  return {
    name: 'local-analysis-api',
    configureServer(server) {
      const routes = new Map([
        ['/api/analyze', handleAnalyzeRequest],
        ['/api/test', handleExecuteRequest],
      ]);
      server.middlewares.use(async (req, res, next) => {
        const handler = routes.get((req.url ?? '').split('?')[0]);
        if (!handler) return next();
        try {
          const chunks: Buffer[] = [];
          for await (const chunk of req)
            chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));

          const headers = new Headers();
          for (const [name, value] of Object.entries(req.headers)) {
            if (typeof value === 'string') headers.set(name, value);
            else if (Array.isArray(value)) headers.set(name, value.join(', '));
          }

          const host = req.headers.host ?? 'localhost';
          const request = new Request(`http://${host}${req.url ?? '/'}`, {
            method: req.method ?? 'GET',
            headers,
            body: chunks.length ? Buffer.concat(chunks).toString('utf8') : undefined,
          });
          const apiResponse = await handler(request);
          res.statusCode = apiResponse.status;
          apiResponse.headers.forEach((value, name) => res.setHeader(name, value));
          res.end(Buffer.from(await apiResponse.arrayBuffer()));
        } catch (error) {
          console.error('Local analysis API adapter failed.', error);
          res.statusCode = 500;
          res.setHeader('Content-Type', 'application/json');
          res.end(JSON.stringify({
            ok: false,
            error: { code: 'LOCAL_API_ERROR', message: 'The local analysis API could not process this request.' },
          }));
        }
      });
    },
  };
}

export default defineConfig(({ mode }) => {
  const env = {
    ...loadEnv(mode, process.cwd(), 'GEMINI_'),
    ...loadEnv(mode, process.cwd(), 'JUDGE0_'),
  };
  for (const key of ['GEMINI_API_KEY', 'GEMINI_MODEL', 'JUDGE0_URL', 'JUDGE0_API_KEY'] as const) {
    if (!process.env[key] && env[key]) process.env[key] = env[key];
  }
  return { envPrefix: 'VITE_', plugins: [localAnalysisApi(), react(), tailwindcss()] };
});
