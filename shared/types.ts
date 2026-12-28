import type { Analysis, Input } from './analysisSchema';

export type {
  Analysis,
  AnalysisTopic,
  Concept,
  Finding,
  Flow,
  Input,
  LegacyAnalysisTopic,
  Language,
  Solution,
} from './analysisSchema';

export type ApiResponse<T> =
  | { ok: true; data: T }
  | { ok: false; error: { code: string; message: string } };

export interface HistoryEntry {
  id: string;
  schemaVersion: 2 | 3;
  legacy?: boolean;
  createdAt: string;
  input: Input;
  result: Analysis;
}
