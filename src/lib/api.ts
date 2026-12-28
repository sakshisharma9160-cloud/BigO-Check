import { z } from 'zod';
import { analysisSchema } from '../../shared/analysisSchema';
import type { Analysis, ApiResponse, Input, Language } from '../../shared/types';
import { problems } from '../../shared/problems';

export const SAMPLES: Record<Language, string> = problems[0].solutions;
export const LIMITS = { code: 8000, problem: 3000 };
export interface TestCaseResult {
  name: string;
  status: 'passed' | 'failed';
  input: string;
  expected: string;
  actual: string;
  details: string;
}
export type TestResponse = ApiResponse<{ problemId: string; cases: TestCaseResult[] }>;

const successSchema = z.object({
  ok: z.literal(true),
  data: analysisSchema,
}).strict();

const errorSchema = z.object({
  ok: z.literal(false),
  error: z.object({
    code: z.string(),
    message: z.string(),
  }).strict(),
}).strict();

const fail = (code: string, message: string): ApiResponse<Analysis> => ({
  ok: false,
  error: { code, message },
});

export async function analyze(input: Input, simulateError = false): Promise<ApiResponse<Analysis>> {
  if (!input.code.trim())
    return fail('BAD_INPUT', 'Add some code, then analyze it.');
  if (input.code.length > LIMITS.code || input.problem.length > LIMITS.problem)
    return fail('TOO_LARGE', `Keep code under ${LIMITS.code} and the problem under ${LIMITS.problem} characters.`);
  if (simulateError)
    return fail('LLM_UNAVAILABLE', 'The analysis service did not respond. Your code is kept; try again.');

  let response: Response;
  try {
    response = await fetch('/api/analyze', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(input),
    });
  } catch {
    return fail('NETWORK_ERROR', 'The analysis service could not be reached. Check the deployment and try again.');
  }

  let payload: unknown;
  try {
    payload = await response.json();
  } catch {
    return fail('INVALID_RESPONSE', 'The analysis service returned an unreadable response.');
  }

  const success = successSchema.safeParse(payload);
  if (response.ok && success.success)
    return { ok: true, data: success.data.data };

  const error = errorSchema.safeParse(payload);
  if (!response.ok && error.success)
    return { ok: false, error: error.data.error };

  return fail('INVALID_RESPONSE', 'The analysis service returned data in an unexpected format.');
}

export async function executeTests(input: Input): Promise<TestResponse> {
  if (!input.problemId)
    return { ok: false, error: { code: 'PROBLEM_REQUIRED', message: 'Select a supported problem before running its test cases.' } };
  if (!input.code.trim())
    return { ok: false, error: { code: 'BAD_INPUT', message: 'Add code before running test cases.' } };
  if (input.code.length > LIMITS.code)
    return { ok: false, error: { code: 'TOO_LARGE', message: `Keep code under ${LIMITS.code} characters.` } };

  let response: Response;
  try {
    response = await fetch('/api/test', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ code: input.code, language: input.language, problemId: input.problemId }),
    });
  } catch {
    return { ok: false, error: { code: 'NETWORK_ERROR', message: 'The code-execution service could not be reached.' } };
  }

  let payload: unknown;
  try {
    payload = await response.json();
  } catch {
    return { ok: false, error: { code: 'INVALID_RESPONSE', message: 'The code-execution service returned an unreadable response.' } };
  }
  const success = z.object({
    ok: z.literal(true),
    data: z.object({
      problemId: z.string(),
      cases: z.array(z.object({
        name: z.string(),
        status: z.enum(['passed', 'failed']),
        input: z.string(),
        expected: z.string(),
        actual: z.string(),
        details: z.string(),
      }).strict()),
    }).strict(),
  }).strict().safeParse(payload);
  if (response.ok && success.success)
    return { ok: true, data: success.data.data };

  const error = errorSchema.safeParse(payload);
  if (!response.ok && error.success)
    return { ok: false, error: error.data.error };
  return { ok: false, error: { code: 'INVALID_RESPONSE', message: 'The code-execution service returned data in an unexpected format.' } };
}
