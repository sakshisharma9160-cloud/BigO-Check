import { useEffect, useRef } from 'react';
import Editor, { type BeforeMount, type OnMount } from '@monaco-editor/react';
import type { Finding, Input, Language } from '../../shared/types';
import Icon from './Icon';
import { LIMITS } from '../lib/api';
import { copyText } from '../lib/clipboard';
import { problems } from '../../shared/problems';

interface Props {
  input: Input;
  theme: string;
  findings: Finding[];
  focusLine: { line: number; at: number } | null;
  onChange: (patch: Partial<Input>) => void;
  onLanguage: (l: Language) => void;
  onProblem: (id: string) => void;
  onSample: () => void;
  onClear: () => void;
  onNotify: (message: string) => void;
}

const configureMonaco: BeforeMount = monaco => {
  monaco.editor.defineTheme('bigocheck-dark', {
    base: 'vs-dark',
    inherit: true,
    rules: [],
    colors: {
      'editor.background': '#111113',
      'editor.foreground': '#d4d4d8',
      'editorGutter.background': '#111113',
      'editorLineNumber.foreground': '#52525b',
      'editorLineNumber.activeForeground': '#a78bfa',
      'editorCursor.foreground': '#a78bfa',
      'editor.lineHighlightBackground': '#18181b',
      'editor.selectionBackground': '#5b21b688',
      'editor.inactiveSelectionBackground': '#5b21b644',
      'editorIndentGuide.background1': '#27272a',
      'editorIndentGuide.activeBackground1': '#52525b',
    },
  });
  monaco.editor.defineTheme('bigocheck-light', {
    base: 'vs',
    inherit: true,
    rules: [],
    colors: {
      'editor.background': '#ffffff',
      'editor.foreground': '#27272a',
      'editorGutter.background': '#ffffff',
      'editorLineNumber.foreground': '#a1a1aa',
      'editorLineNumber.activeForeground': '#7c3aed',
      'editorCursor.foreground': '#7c3aed',
      'editor.lineHighlightBackground': '#f5f3ff',
      'editor.selectionBackground': '#c4b5fd66',
      'editor.inactiveSelectionBackground': '#ddd6fe66',
      'editorIndentGuide.background1': '#e4e4e7',
      'editorIndentGuide.activeBackground1': '#a1a1aa',
    },
  });
};

export default function CodeInput({ input, theme, findings, focusLine, onChange, onLanguage, onProblem, onSample, onClear, onNotify }: Props) {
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
    <section className="editor-card" aria-label="Code input">
      <div className="editor-card-header">
        <div className="editor-heading">
          <span className="editor-heading-icon"><Icon name="sample" size={18} /></span>
          <div><p className="eyebrow">SOURCE CODE</p><h2>Solution editor</h2></div>
        </div>
        <label className="language-select">
          <span>LANGUAGE</span>
          <select value={input.language} onChange={e => onLanguage(e.target.value as Language)}>
            <option value="python">Python</option>
            <option value="cpp">C++</option>
            <option value="java">Java</option>
          </select>
        </label>
      </div>
      <div className="editor-toolbar" role="toolbar" aria-label="Code editor actions">
        <div className="editor-toolbar-label"><span className="toolbar-pulse" /> EDITOR</div>
        <button type="button" onClick={onSample} title="Load this problem's reference solution"><Icon name="sample" size={14} /><span>Reference</span></button>
        <button type="button" onClick={pasteCode} title="Paste code"><Icon name="paste" size={14} /><span>Paste</span></button>
        <button type="button" onClick={copyCode} title="Copy code"><Icon name="copy" size={14} /><span>Copy</span></button>
        <button type="button" className="clear-action" onClick={onClear} title="Clear editor" disabled={!input.code}><Icon name="trash" size={14} /><span>Clear</span></button>
      </div>
      <div className="monaco-wrap">
        <Editor language={input.language} value={input.code} theme={theme === 'dark' ? 'bigocheck-dark' : 'bigocheck-light'} beforeMount={configureMonaco} loading="Loading editor…"
          onChange={v => onChange({ code: v ?? '' })}
          onMount={e => { editor.current = e; marks.current = e.createDecorationsCollection(); draw(); }}
          options={{ minimap: { enabled: false }, fontSize: 13, lineNumbersMinChars: 3, padding: { top: 18, bottom: 18 }, scrollBeyondLastLine: false, automaticLayout: true, ariaLabel: 'Code editor' }} />
      </div>
      <div className="editor-footer">
        <span><i className="editor-live-dot" /> Python / C++ / Java</span>
        <span className={input.code.length > LIMITS.code ? 'limit exceeded' : 'limit'}>{input.code.length.toLocaleString()} <span>/ {LIMITS.code.toLocaleString()} characters</span></span>
      </div>
      <div className="problem-field">
        <span className="problem-label"><span>Problem context</span><small>Optional</small></span>
        <select className="problem-select" aria-label="Select a DSA problem" value={input.problemId ?? ''} onChange={e => onProblem(e.target.value)}>
          <option value="">Custom problem</option>
          {problems.map(problem => <option key={problem.id} value={problem.id}>{problem.title} · {problem.difficulty}</option>)}
        </select>
        <textarea aria-label="Problem statement and context" rows={3} maxLength={LIMITS.problem} value={input.problem}
          placeholder="Example: return indices of two different numbers that add to target. n ≤ 10,000." onChange={e => onChange({ problem: e.target.value })} />
        <span className="problem-count">{input.problem.length} / {LIMITS.problem} characters</span>
        {input.problemId && <details className="editor-reference">
          <summary>View {input.language.toUpperCase()} reference solution</summary>
          <pre><code>{problems.find(problem => problem.id === input.problemId)?.solutions[input.language]}</code></pre>
        </details>}
      </div>
    </section>
  );
}
