import { useEffect, useRef } from 'react';
import Editor, { type OnMount } from '@monaco-editor/react';
import type { Finding, Input, Language } from '../../shared/types';
import { LIMITS } from '../lib/api';
import { copyText } from '../lib/clipboard';

interface Props {
  input: Input;
  theme: string;
  findings: Finding[];
  focusLine: { line: number; at: number } | null;
  onChange: (patch: Partial<Input>) => void;
  onLanguage: (l: Language) => void;
  onSample: () => void;
  onClear: () => void;
  onNotify: (message: string) => void;
}

export default function CodeInput({ input, theme, findings, focusLine, onChange, onLanguage, onSample, onClear, onNotify }: Props) {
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

  async function copyCode() {
    if (!input.code) return onNotify('There is no code to copy.');
    const copied = await copyText(input.code);
    onNotify(copied ? 'Code copied to clipboard.' : 'Clipboard unavailable.');
  }

  async function pasteCode() {
    try {
      const text = await navigator.clipboard.readText();
      onChange({ code: text });
      onNotify('Code pasted from clipboard.');
    } catch {
      onNotify('Paste permission denied or clipboard unavailable.');
    }
  }

  return (
    <section className="code-panel" aria-label="Code input">
      <div className="code-panel-header">
        <div>
          <span className="panel-kicker">Source</span>
          <h2>Code editor</h2>
        </div>
        <label className="language-select">
          <span>Language</span>
          <select value={input.language} onChange={e => onLanguage(e.target.value as Language)}>
            <option value="python">Python</option>
            <option value="cpp">C++</option>
          </select>
        </label>
      </div>
      <div className="editor-toolbar" role="toolbar" aria-label="Code editor actions">
        <button type="button" onClick={onSample} title="Load sample code">Sample</button>
        <button type="button" onClick={pasteCode} title="Paste code">Paste</button>
        <button type="button" onClick={copyCode} title="Copy code">Copy</button>
        <button type="button" className="clear-action" onClick={onClear} title="Clear editor" disabled={!input.code}>Clear</button>
      </div>
      <div className="monaco-wrap">
        <Editor language={input.language} value={input.code} theme={theme === 'dark' ? 'vs-dark' : 'light'} loading="Loading editor…"
          onChange={v => onChange({ code: v ?? '' })}
          onMount={e => { editor.current = e; marks.current = e.createDecorationsCollection(); draw(); }}
          options={{ minimap: { enabled: false }, fontSize: 14, lineNumbersMinChars: 3, padding: { top: 14, bottom: 14 }, scrollBeyondLastLine: false, automaticLayout: true, ariaLabel: 'Code editor' }} />
      </div>
      <div className="editor-footer">
        <span className={input.code.length > LIMITS.code ? 'limit exceeded' : 'limit'}>{input.code.length} / {LIMITS.code}</span>
      </div>
      <label className="problem-field">Problem statement <span>(optional)</span>
        <textarea rows={3} maxLength={LIMITS.problem} value={input.problem}
          placeholder="Example: return indices of two different numbers that add to target. n ≤ 10,000." onChange={e => onChange({ problem: e.target.value })} />
      </label>
    </section>
  );
}
