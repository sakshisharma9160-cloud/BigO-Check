export type Language = 'python' | 'cpp';
export interface Finding { line: number; lineText: string; type: 'syntax' | 'logic' | 'edge_case' | 'redundancy'; certainty: 'confirmed' | 'likely_bug' | 'improvement'; title: string; explanation: string; failingInput: string; fix: string }
export interface Solution { kind: 'optimal' | 'alternative'; name: string; code: string; explanation: string; time: string; space: string; reasoning: string; pros: string; cons: string; tradeoffs: string }
export interface Flow { nodes: { id: string; label: string; shape: 'start_end' | 'process' | 'decision' | 'loop' }[]; edges: { from: string; to: string; label: string }[] }
export interface Analysis {
  summary: string; assumptions: string[]; bugs: Finding[];
  submitted: { time: string; space: string; reasoning: string; inefficiencies: { line: number; note: string }[]; verdict: 'good_as_is' | 'better_exists' | 'depends_on_constraints'; verdictReason: string };
  solutions: Solution[]; flowchart: Flow;
  topics: { name: string; why: string; signal: string }[];
  radar: { followUps: { question: string; answerHint: string }[]; edgeCasesToMention: string[]; pitch: string };
}
export interface Concept { name: string; definition: string; simple: string; whyHere: string; steps: string[]; example: string; mistakes: string[]; learnNext: string[] }
export interface Input { code: string; language: Language; problem: string }
export type ApiResponse<T> = { ok: true; data: T } | { ok: false; error: { code: string; message: string } };
export interface HistoryEntry { id: string; schemaVersion: 2; createdAt: string; input: Input; result: Analysis }
