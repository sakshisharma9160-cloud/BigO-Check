import { z } from 'zod';

export const languageSchema = z.enum(['python', 'cpp', 'java']);

export const inputSchema = z.object({
  code: z.string().min(1).max(8000).refine(value => value.trim().length > 0),
  language: languageSchema,
  problem: z.string().max(3000),
  problemId: z.string().max(80).optional(),
}).strict();

export const findingSchema = z.object({
  line: z.number().int().min(0),
  lineText: z.string().max(300),
  type: z.enum(['syntax', 'logic', 'edge_case', 'redundancy']),
  certainty: z.enum(['confirmed', 'likely_bug', 'improvement']),
  title: z.string().min(1).max(160),
  explanation: z.string().min(1).max(1200),
  failingInput: z.string().max(800),
  fix: z.string().min(1).max(1200),
}).strict();

export const solutionSchema = z.object({
  kind: z.enum(['optimal', 'alternative']),
  name: z.string().min(1).max(160),
  code: z.string().max(12000),
  explanation: z.string().min(1).max(1200),
  time: z.string().min(1).max(120),
  space: z.string().min(1).max(120),
  reasoning: z.string().min(1).max(1200),
  pros: z.string().max(500),
  cons: z.string().max(500),
  tradeoffs: z.string().max(800),
}).strict();

export const flowSchema = z.object({
  nodes: z.array(z.object({
    id: z.string().min(1).max(40),
    label: z.string().min(1).max(120),
    shape: z.enum(['start_end', 'process', 'decision', 'loop']),
  }).strict()).min(2).max(15),
  edges: z.array(z.object({
    from: z.string().min(1).max(40),
    to: z.string().min(1).max(40),
    label: z.string().max(80),
  }).strict()).max(30),
}).strict();

export const conceptSchema = z.object({
  name: z.string().min(1).max(120),
  definition: z.string().min(1).max(1200),
  simple: z.string().min(1).max(1200),
  whyHere: z.string().min(1).max(1200),
  steps: z.array(z.string().min(1).max(500)).min(1).max(12),
  example: z.string().min(1).max(1200),
  mistakes: z.array(z.string().min(1).max(500)).max(10),
  learnNext: z.array(z.string().min(1).max(300)).max(10),
}).strict();

export const analysisTopicSchema = conceptSchema.extend({
  why: z.string().min(1).max(800),
  signal: z.string().min(1).max(800),
}).strict();

export const analysisSchema = z.object({
  summary: z.string().min(1).max(1200),
  assumptions: z.array(z.string().min(1).max(600)).max(12),
  bugs: z.array(findingSchema).max(30),
  submitted: z.object({
    time: z.string().min(1).max(120),
    space: z.string().min(1).max(120),
    reasoning: z.string().min(1).max(1200),
    inefficiencies: z.array(z.object({
      line: z.number().int().min(0),
      note: z.string().min(1).max(600),
    }).strict()).max(20),
    verdict: z.enum(['good_as_is', 'better_exists', 'depends_on_constraints']),
    verdictReason: z.string().min(1).max(1200),
  }).strict(),
  solutions: z.array(solutionSchema).min(1).max(4),
  flowchart: flowSchema,
  topics: z.array(analysisTopicSchema).min(1).max(8),
  radar: z.object({
    followUps: z.array(z.object({
      question: z.string().min(1).max(500),
      answerHint: z.string().min(1).max(1000),
    }).strict()).min(1).max(10),
    edgeCasesToMention: z.array(z.string().min(1).max(500)).max(12),
    pitch: z.string().min(1).max(1600),
  }).strict(),
}).strict();

export type Language = z.infer<typeof languageSchema>;
export type Input = z.infer<typeof inputSchema>;
export type Finding = z.infer<typeof findingSchema>;
export type Solution = z.infer<typeof solutionSchema>;
export type Flow = z.infer<typeof flowSchema>;
export type Concept = z.infer<typeof conceptSchema>;
export type AnalysisTopic = z.infer<typeof analysisTopicSchema>;
type SchemaAnalysis = z.infer<typeof analysisSchema>;
export type LegacyAnalysisTopic = Pick<AnalysisTopic, 'name' | 'why' | 'signal'>;
export type Analysis = Omit<SchemaAnalysis, 'topics'> & {
  topics: Array<AnalysisTopic | LegacyAnalysisTopic>;
};
