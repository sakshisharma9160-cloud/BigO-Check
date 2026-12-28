import { z } from 'zod';
import { languageSchema } from '../shared/analysisSchema.ts';
import { getProblem } from '../shared/problems.ts';

const requestSchema = z.object({
  code: z.string().min(1).max(8000).refine(value => value.trim().length > 0),
  language: languageSchema,
  problemId: z.string().min(1).max(80),
}).strict();

const MAX_BODY_BYTES = 16_000;
const languageIds = { cpp: 54, python: 71, java: 62 } as const;
type CaseResult = {
  name: string;
  status: 'passed' | 'failed';
  input: string;
  expected: string;
  actual: string;
  details: string;
};

function response(body: unknown, status = 200): Response {
  return Response.json(body, { status, headers: { 'Cache-Control': 'no-store' } });
}

function failure(code: string, message: string, status: number): Response {
  return response({ ok: false, error: { code, message } }, status);
}

function normalizeOutput(value: string): string {
  return value.trim().split(/\s+/).filter(Boolean).join(' ');
}

function sandboxUrl(): URL | undefined {
  const configured = process.env.JUDGE0_URL?.trim();
  if (!configured) return undefined;
  const url = new URL(configured);
  const localHost = ['localhost', '127.0.0.1', '::1', '[::1]'].includes(url.hostname);
  if (url.username || url.password || url.search || url.hash)
    throw new Error('JUDGE0_URL must not include credentials, a query, or a fragment.');
  if (url.protocol !== 'https:' && !(url.protocol === 'http:' && localHost))
    throw new Error('JUDGE0_URL must use HTTPS except for a local development instance.');
  return new URL(`${url.toString().replace(/\/+$/, '')}/submissions`);
}

export async function handleExecuteRequest(request: Request): Promise<Response> {
  if (request.method !== 'POST')
    return failure('METHOD_NOT_ALLOWED', 'Use POST to run the problem test cases.', 405);

  const declaredLength = Number(request.headers.get('content-length') ?? 0);
  if (declaredLength > MAX_BODY_BYTES)
    return failure('TOO_LARGE', 'The test request is too large.', 413);

  let rawBody: string;
  try {
    rawBody = await request.text();
  } catch {
    return failure('INVALID_REQUEST', 'The test request body could not be read.', 400);
  }
  if (new TextEncoder().encode(rawBody).byteLength > MAX_BODY_BYTES)
    return failure('TOO_LARGE', 'The test request is too large.', 413);

  let parsedBody: unknown;
  try {
    parsedBody = JSON.parse(rawBody);
  } catch {
    return failure('INVALID_JSON', 'Send the code, language, and problem as valid JSON.', 400);
  }
  const parsed = requestSchema.safeParse(parsedBody);
  if (!parsed.success)
    return failure('BAD_INPUT', 'Provide non-empty code in C++, Python, or Java and select a supported problem.', 400);

  const problem = getProblem(parsed.data.problemId);
  if (!problem)
    return failure('UNKNOWN_PROBLEM', 'That problem is not in the supported problem catalog.', 400);

  let url: URL | undefined;
  try {
    url = sandboxUrl();
  } catch (error) {
    console.error(error instanceof Error ? error.message : 'Invalid Judge0 URL configuration.');
    return failure('SANDBOX_CONFIGURATION', 'The configured code-execution service URL is invalid.', 503);
  }
  if (!url)
    return failure('SANDBOX_NOT_CONFIGURED', 'Code execution is unavailable until a trusted Judge0 sandbox is configured on the server.', 503);

  const results: CaseResult[] = [];
  for (const testCase of problem.cases) {
    let sandboxResponse: Response;
    try {
      const headers = new Headers({ 'Content-Type': 'application/json' });
      const token = process.env.JUDGE0_API_KEY?.trim();
      if (token) headers.set('X-Auth-Token', token);

      sandboxResponse = await fetch(`${url.toString()}?base64_encoded=false&wait=true`, {
        method: 'POST',
        headers,
        body: JSON.stringify({
          source_code: parsed.data.code,
          language_id: languageIds[parsed.data.language],
          stdin: testCase.input,
          expected_output: testCase.expectedOutput,
          cpu_time_limit: 2,
          wall_time_limit: 5,
          memory_limit: 128000,
          max_output_size: 1024,
        }),
        signal: AbortSignal.timeout(8_000),
      });
    } catch (error) {
      const timeout = error instanceof Error && error.name === 'TimeoutError';
      console.error(timeout ? 'Judge0 execution timed out.' : 'Judge0 execution request failed.');
      return failure(
        timeout ? 'SANDBOX_TIMEOUT' : 'SANDBOX_UNAVAILABLE',
        timeout ? 'The code-execution service timed out. Try again.' : 'The code-execution service could not be reached.',
        timeout ? 504 : 502,
      );
    }

    if (!sandboxResponse.ok) {
      console.error(`Judge0 returned HTTP ${sandboxResponse.status}.`);
      return failure('SANDBOX_ERROR', 'The code-execution service could not run these tests.', 502);
    }

    let result: {
      status?: { id?: number; description?: string };
      stdout?: string | null;
      stderr?: string | null;
      compile_output?: string | null;
      message?: string | null;
    };
    try {
      result = await sandboxResponse.json();
    } catch {
      return failure('SANDBOX_INVALID_RESPONSE', 'The code-execution service returned an unreadable result.', 502);
    }
    if (!result.status?.id || result.status.id < 3)
      return failure('SANDBOX_INCOMPLETE', 'The code-execution service did not finish these tests. Configure Judge0 synchronous wait support and try again.', 502);

    const actual = (result.stdout ?? '').slice(0, 1000);
    const detail = (result.compile_output || result.stderr || result.message || result.status?.description || '').slice(0, 1000);
    const passed = result.status?.id === 3 &&
      normalizeOutput(actual) === normalizeOutput(testCase.expectedOutput);
    results.push({
      name: testCase.name,
      status: passed ? 'passed' : 'failed',
      input: testCase.input.trim(),
      expected: testCase.expectedOutput.trim(),
      actual: actual.trim(),
      details: passed ? '' : detail || result.status?.description || 'Output did not match the expected answer.',
    });
  }

  return response({ ok: true, data: { problemId: problem.id, cases: results } });
}
