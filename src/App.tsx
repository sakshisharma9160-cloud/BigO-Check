import { useEffect, useMemo, useRef, useState } from 'react';
import type { Analysis, HistoryEntry, Input, Language } from '../shared/types';
import CodeInput from './components/CodeInput';
import ErrorBoundary from './components/ErrorBoundary';
import HistoryDrawer from './components/HistoryDrawer';
import BugAudit from './components/tabs/BugAudit';
import Solutions from './components/tabs/Solutions';
import Flowchart from './components/tabs/Flowchart';
import Topics from './components/tabs/Topics';
import Radar from './components/tabs/Radar';
import { analyze, SAMPLES } from './lib/api';
import { copyText } from './lib/clipboard';
import { loadHistory, saveHistory } from './lib/history';
import { syntaxCheck } from './lib/syntaxCheck';

const TABS = [
  { label: 'Overview', short: 'Overview' },
  { label: 'Complexity', short: 'Complexity' },
  { label: 'Bug Audit', short: 'Bugs' },
  { label: 'Flowchart', short: 'Flowchart' },
  { label: 'Solutions', short: 'Solutions' },
  { label: 'Topics', short: 'Topics' },
] as const;
type State = { status: 'empty' } | { status: 'loading' } | { status: 'error'; message: string } | { status: 'success'; data: Analysis; input: Input };

export default function App() {
  const [input, setInput] = useState<Input>({ code: SAMPLES.python, language: 'python', problem: '' });
  const [state, setState] = useState<State>({ status: 'empty' });
  const [tab, setTab] = useState(0);
  const [history, setHistory] = useState(loadHistory);
  const [drawer, setDrawer] = useState(false);
  const [theme, setTheme] = useState('dark');
  const [simulate, setSimulate] = useState(false);
  const [notice, setNotice] = useState('');
  const [focusLine, setFocusLine] = useState<{ line: number; at: number } | null>(null);
  const [confirmClear, setConfirmClear] = useState(false);
  const resultsRef = useRef<HTMLElement>(null);
  const noticeTimer = useRef<number | null>(null);
  useEffect(() => { document.documentElement.dataset.theme = theme; }, [theme]);
  useEffect(() => () => { if (noticeTimer.current) window.clearTimeout(noticeTimer.current); }, []);

  const stale = state.status === 'success' && JSON.stringify(state.input) !== JSON.stringify(input);
  const findings = useMemo(() => state.status === 'success' && !stale ? state.data.bugs : [], [state, stale]);
  const isDemoMismatch = state.status === 'success' && state.input.code.trim() !== SAMPLES.python.trim();

  function persist(list: HistoryEntry[]) {
    const saved = saveHistory(list);
    setNotice(saved ? '' : 'Browser storage is unavailable, so history will not survive a reload.');
    setHistory(saved ?? list);
  }

  function notify(message: string) {
    setNotice(message);
    if (noticeTimer.current) window.clearTimeout(noticeTimer.current);
    noticeTimer.current = window.setTimeout(() => setNotice(''), 3200);
  }

  async function run() {
    const snapshot = { ...input };
    setState({ status: 'loading' });
    try {
      const res = await analyze(snapshot, simulate);
      if (!res.ok) return setState({ status: 'error', message: res.error.message });
      const syntax = await syntaxCheck(snapshot.code, snapshot.language).catch(() => []);
      const data = { ...res.data, bugs: [...syntax, ...res.data.bugs] };
      setState({ status: 'success', data, input: snapshot }); setTab(0);
      persist([{ id: `${Date.now()}`, schemaVersion: 2, createdAt: new Date().toISOString(), input: snapshot, result: data }, ...history]);
      window.setTimeout(() => resultsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 50);
    } catch { setState({ status: 'error', message: 'Something went wrong. Try again.' }); }
  }

  function changeLanguage(language: Language) {
    const untouched = Object.values(SAMPLES).includes(input.code);
    setInput({ ...input, language, code: untouched ? SAMPLES[language] : input.code });
  }

  async function copyAnalysis() {
    if (state.status !== 'success') return;
    const ok = await copyText(JSON.stringify({
      summary: state.data.summary,
      submitted: state.data.submitted,
      bugs: state.data.bugs,
      solutions: state.data.solutions,
    }, null, 2));
    notify(ok ? 'Analysis copied to clipboard.' : 'Clipboard unavailable.');
  }

  function exportAnalysis() {
    if (state.status !== 'success') return;
    const blob = new Blob([JSON.stringify(state.data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'bigocheck-analysis.json';
    a.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 0);
    notify('Analysis exported as JSON.');
  }

  function clearEditor() {
    if (!input.code.trim()) return;
    setConfirmClear(true);
  }

  return (
    <div className="app-shell">
      <header className="topbar">
        <a className="brand" href="#workspace" aria-label="BigO-Check workspace">
          <span className="brand-mark" aria-hidden="true">B<span>O</span></span>
          <span><strong>BigO-Check</strong><small>Algorithm analysis workspace</small></span>
        </a>
        <div className="topbar-actions">
          <button className="icon-button" type="button" aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'} title={theme === 'dark' ? 'Light theme' : 'Dark theme'} onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}>
            {theme === 'dark' ? '☀' : '◐'}
          </button>
          <button className="history-button" type="button" onClick={() => setDrawer(true)}>
            <span aria-hidden="true">↶</span> History <span className="count">{history.length}</span>
          </button>
        </div>
      </header>

      {notice && <div className="toast" role="status" aria-live="polite">{notice}</div>}

      <main id="workspace" className="workspace">
        <div className="editor-column">
          <CodeInput input={input} theme={theme} findings={findings} focusLine={focusLine}
            onChange={p => setInput(v => ({ ...v, ...p }))} onLanguage={changeLanguage}
            onSample={() => { setInput(v => ({ ...v, code: SAMPLES[v.language], problem: '' })); notify('Sample code loaded.'); }}
            onClear={clearEditor} onNotify={notify} />
          <button className="analyze-button" type="button" disabled={state.status === 'loading' || !input.code.trim()} onClick={run}>
            {state.status === 'loading' ? <><span className="spinner" /> Analyzing code…</> : <><span aria-hidden="true">▶</span> Analyze Code</>}
          </button>
          <div className="editor-meta">
            <span>Local demo · code stays in this browser</span>
            <label className="simulate-toggle"><input type="checkbox" checked={simulate} onChange={e => setSimulate(e.target.checked)} /> Simulate failure</label>
          </div>
        </div>

        <section ref={resultsRef} className="results-column" aria-label="Analysis">
          <nav className="analysis-nav" role="tablist" aria-label="Analysis sections">
            {TABS.map((item, i) => (
              <button key={item.label} type="button" role="tab" aria-selected={tab === i} onClick={() => setTab(i)} className={tab === i ? 'active' : ''}>
                <span>{item.short}</span>
              </button>
            ))}
          </nav>
          <div role="tabpanel" aria-live="polite" className="results-panel">
            {state.status === 'empty' && (
              <div className="empty-state">
                <div className="empty-icon" aria-hidden="true">⌁</div>
                <h2>Ready to analyze</h2>
                <p>A Python two-sum sample is loaded. Run the analysis to inspect complexity, bugs, solutions, and a flowchart.</p>
              </div>
            )}
            {state.status === 'loading' && (
              <div className="loading-state" role="status">
                <span className="sr-only">Analyzing code</span>
                {[0, 1, 2].map(i => <div key={i} className="skeleton-card"><span /><span /><span /></div>)}
              </div>
            )}
            {state.status === 'error' && (
              <div className="error-state" role="alert">
                <div className="error-icon" aria-hidden="true">!</div>
                <div><h2>Analysis could not complete</h2><p>{state.message}</p></div>
                <button className="button secondary" type="button" onClick={run}>Try again</button>
              </div>
            )}
            {state.status === 'success' && (
              <>
                <div className="results-toolbar">
                  <div>
                    <p className="eyebrow">Analysis complete</p>
                    {stale && <p className="stale-warning">Input changed · results need refresh</p>}
                    {isDemoMismatch && <p className="demo-warning">Demo mismatch · mock data describes the Python two_sum sample</p>}
                  </div>
                  <div className="toolbar-actions">
                    <button className="button ghost" type="button" onClick={copyAnalysis}>Copy result</button>
                    <button className="button ghost" type="button" onClick={exportAnalysis}>Export JSON</button>
                    <button className="button secondary" type="button" onClick={run}>Re-analyze</button>
                  </div>
                </div>
                <ErrorBoundary key={`${tab}-${state.input.code}`}>
                  {tab === 0 && (
                    <div className="overview-grid">
                      <article className="summary-card"><p className="eyebrow">Summary</p><h2>{state.data.summary}</h2></article>
                      <article className="metric-card"><p>Time complexity</p><strong>{state.data.submitted.time}</strong></article>
                      <article className="metric-card"><p>Space complexity</p><strong>{state.data.submitted.space}</strong></article>
                      <article className="assumptions-card"><p className="eyebrow">Assumptions</p><ul>{state.data.assumptions.map(a => <li key={a}>{a}</li>)}</ul></article>
                    </div>
                  )}
                  {tab === 1 && <Radar radar={state.data.radar} submitted={state.data.submitted} />}
                  {tab === 2 && <BugAudit findings={state.data.bugs} onLine={line => !stale && setFocusLine({ line, at: Date.now() })} onNotify={notify} />}
                  {tab === 3 && <Flowchart flow={state.data.flowchart} theme={theme} onNotify={notify} />}
                  {tab === 4 && <Solutions data={state.data} onNotify={notify} onLoad={code => { setInput(v => ({ ...v, code })); notify('Solution loaded into the editor.'); }} />}
                  {tab === 5 && <Topics topics={state.data.topics} />}
                </ErrorBoundary>
              </>
            )}
          </div>
        </section>
      </main>

      {drawer && <HistoryDrawer entries={history} onClose={() => setDrawer(false)}
        onDelete={id => { persist(history.filter(e => e.id !== id)); notify('History entry deleted.'); }}
        onClear={() => persist([])}
        onOpen={e => { setInput(e.input); setState({ status: 'success', data: e.result, input: e.input }); setTab(0); setDrawer(false); notify('History entry restored.'); }} />}

      {confirmClear && (
        <div className="dialog-backdrop" role="presentation" onMouseDown={e => e.target === e.currentTarget && setConfirmClear(false)}>
          <div className="confirm-dialog" role="dialog" aria-modal="true" aria-labelledby="clear-title" onKeyDown={e => e.key === 'Escape' && setConfirmClear(false)}>
            <p className="dialog-icon" aria-hidden="true">⌫</p>
            <h2 id="clear-title">Clear the editor?</h2>
            <p>This removes the current code and problem statement. This action cannot be undone.</p>
            <div className="dialog-actions">
              <button className="button secondary" type="button" autoFocus onClick={() => setConfirmClear(false)}>Cancel</button>
              <button className="button destructive" type="button" onClick={() => { setInput(v => ({ ...v, code: '', problem: '' })); setConfirmClear(false); notify('Editor cleared.'); }}>Clear editor</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
