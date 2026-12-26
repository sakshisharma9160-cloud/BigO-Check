// Local demo implementation. Replace with a server-side API when live analysis is configured.
import mock from '../mocks/analysis.json';
import type { Analysis, ApiResponse, Concept, Input } from '../../shared/types';

export const SAMPLES = mock.samples;
export const LIMITS = { code: 8000, problem: 3000 };
const wait = (ms: number) => new Promise(r => setTimeout(r, ms));
const fail = (code: string, message: string) => ({ ok: false as const, error: { code, message } });
const normalize = (value: string) => value.replace(/\r\n/g, '\n').trim();

function supportsMock(input: Input): boolean {
  const prompt = input.problem.trim();
  const describesTwoSum = !prompt || /\b(two[\s-]*sum|two (?:different )?numbers|two indices|indices?.*target)\b/i.test(prompt);
  return input.language === 'python' && normalize(input.code) === normalize(SAMPLES.python) && describesTwoSum;
}

/** Move each finding to the line that matches its lineText; 0 means no marker. */
function locate(a: Analysis, code: string): Analysis {
  const lines = code.split('\n').map(l => l.trim());
  const bugs = a.bugs.map(b => ({ ...b, line: lines[b.line - 1] === b.lineText ? b.line : lines.indexOf(b.lineText) + 1 }));
  return { ...a, bugs };
}

export async function analyze(input: Input, simulateError = false): Promise<ApiResponse<Analysis>> {
  if (!input.code.trim()) return fail('BAD_INPUT', 'Add some code, then analyze it.');
  if (input.code.length > LIMITS.code || input.problem.length > LIMITS.problem)
    return fail('TOO_LARGE', `Keep code under ${LIMITS.code} and the problem under ${LIMITS.problem} characters.`);
  await wait(900);
  if (simulateError) return fail('LLM_UNAVAILABLE', 'The analysis service did not respond. Your code is kept; try again.');
  if (!supportsMock(input))
    return fail('MOCK_UNSUPPORTED', 'This local demo only contains a Python Two Sum fixture. No live analysis service is configured, so arbitrary code cannot be analyzed.');
  return { ok: true, data: locate(mock.analysis as Analysis, input.code) };
}

export async function explain(concept: string): Promise<ApiResponse<Concept>> {
  await wait(400);
  const found = (mock.concepts as Record<string, Concept>)[concept];
  return found ? { ok: true, data: found } : fail('BAD_INPUT', 'No explainer for this concept yet.');
}
