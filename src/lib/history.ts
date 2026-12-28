import type { HistoryEntry } from '../../shared/types';
const KEY = 'bigocheck.history.v1';
const valid = (e: any): e is HistoryEntry =>
  (e?.schemaVersion === 2 || e?.schemaVersion === 3) && typeof e.id === 'string' && typeof e.input?.code === 'string' && Array.isArray(e.result?.bugs) && Array.isArray(e.result?.solutions) && !!e.result?.submitted && !!e.result?.flowchart && !!e.result?.radar && Array.isArray(e.result?.topics);

export function loadHistory(): HistoryEntry[] {
  try {
    const raw: unknown = JSON.parse(localStorage.getItem(KEY) ?? '[]');
    return Array.isArray(raw)
      ? raw.filter(valid).slice(0, 20).map(entry => ({
        ...entry,
        schemaVersion: 3 as const,
        legacy: entry.schemaVersion === 2 || entry.legacy === true,
      }))
      : [];
  } catch { return []; }
}

/** Saves up to 20 entries, dropping the oldest if storage is full. Returns what was stored, or null. */
export function saveHistory(entries: HistoryEntry[]): HistoryEntry[] | null {
  let list = entries.slice(0, 20);
  for (;;) {
    try { localStorage.setItem(KEY, JSON.stringify(list)); return list; }
    catch { if (!list.length) return null; list = list.slice(0, -1); }
  }
}
