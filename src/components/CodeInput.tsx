import { useEffect, useRef } from 'react';
import Editor, { type OnMount } from '@monaco-editor/react';
import type { Finding, Input, Language } from '../../shared/types';
import { LIMITS } from '../lib/api';

interface Props { input: Input; theme: string; findings: Finding[]; focusLine: { line: number; at: number } | null; onChange: (patch: Partial<Input>) => void; onLanguage: (l: Language) => void }

export default function CodeInput({ input, theme, findings, focusLine, onChange, onLanguage }: Props) {
  const editor = useRef<Parameters<OnMount>[0] | null>(null);
  const marks = useRef<{ set: (d: any[]) => void } | null>(null);
  const draw = () => marks.current?.set(findings.filter(f => f.line > 0).map(f => ({
    range: { startLineNumber: f.line, startColumn: 1, endLineNumber: f.line, endColumn: 1 },
    options: { isWholeLine: true, linesDecorationsClassName: 'line-mark', hoverMessage: { value: f.title.replace(/[\\`*_[\]<>]/g, '') } },
  })));
  useEffect(() => { draw(); }, [findings]);
  useEffect(() => {
    if (!focusLine) return;
    editor.current?.revealLineInCenter(focusLine.line);
    editor.current?.setPosition({ lineNumber: focusLine.line, column: 1 });
    editor.current?.focus();
  }, [focusLine]);

  return (
    <section className="card space-y-3" aria-label="Your code">
      <label className="flex items-center justify-between gap-3 text-sm">Language
        <select className="field !w-40" value={input.language} onChange={e => onLanguage(e.target.value as Language)}>
          <option value="python">Python</option><option value="cpp">C++</option>
        </select>
      </label>
      <div className="h-[380px] overflow-hidden rounded-md border border-line">
        <Editor language={input.language} value={input.code} theme={theme === 'dark' ? 'vs-dark' : 'light'} loading="Loading editor…"
          onChange={v => onChange({ code: v ?? '' })}
          onMount={e => { editor.current = e; marks.current = e.createDecorationsCollection(); draw(); }}
          options={{ minimap: { enabled: false }, fontSize: 14, scrollBeyondLastLine: false, automaticLayout: true, ariaLabel: 'Code editor' }} />
      </div>
      <p className={`text-right text-xs ${input.code.length > LIMITS.code ? 'text-bad' : 'text-mute'}`}>{input.code.length} / {LIMITS.code}</p>
      <label className="block text-sm">Problem statement and constraints (optional)
        <textarea className="field mt-1" rows={4} maxLength={LIMITS.problem} value={input.problem}
          placeholder="Example: return indices of two different numbers that add to target. n ≤ 10,000." onChange={e => onChange({ problem: e.target.value })} />
      </label>
    </section>
  );
}
