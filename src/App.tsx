import { useEffect, useMemo, useRef, useState } from 'react';
import type { Analysis, HistoryEntry, Input, Language } from '../shared/types';
import CodeInput from './components/CodeInput';
import ErrorBoundary from './components/ErrorBoundary';
import HistoryDrawer from './components/HistoryDrawer';
import Icon from './components/Icon';
import LandingPage from './components/LandingPage';
import BugAudit from './components/tabs/BugAudit';
import Solutions from './components/tabs/Solutions';
import Flowchart from './components/tabs/Flowchart';
import Topics from './components/tabs/Topics';
import Radar from './components/tabs/Radar';
import TestCases from './components/tabs/TestCases';
import { analyze, executeTests, SAMPLES, type TestCaseResult } from './lib/api';
import { copyText } from './lib/clipboard';
import { loadHistory, saveHistory } from './lib/history';
import { syntaxCheck } from './lib/syntaxCheck';
import { getProblem, problems } from '../shared/problems';

const FEATURES = [
  { id: 'bug', label: 'Bug detection', icon: 'bug', description: 'Identify likely bugs, errors, and edge cases.' },
  { id: 'optimizer', label: 'Code optimizer', icon: 'solutions', description: 'Compare optimized solutions and their trade-offs.' },
  { id: 'complexity', label: 'Complexity analyzer', icon: 'complexity', description: 'Understand time and space complexity.' },
  { id: 'flowchart', label: 'Flowchart generator', icon: 'flow', description: 'Turn algorithm logic into a visual flow.' },
  { id: 'tutor', label: 'DSA concept tutor', icon: 'topics', description: 'Learn the structures and patterns in your code.' },
  { id: 'interview', label: 'Interview radar', icon: 'radar', description: 'Practice follow-ups, edge cases, and explanations.' },
  { id: 'tests', label: 'Edge-case testing', icon: 'bug', description: 'Run problem-specific cases in a secure sandbox.' },
] as const;
type FeatureId = (typeof FEATURES)[number]['id'];
type State = { status: 'empty' } | { status: 'loading' } | { status: 'error'; message: string } | { status: 'success'; data: Analysis; input: Input };
type TestState = { status: 'idle' } | { status: 'loading' } | { status: 'error'; message: string } | { status: 'success'; cases: TestCaseResult[]; input: Input };

export default function App() {
  const [input, setInput] = useState<Input>({ code: SAMPLES.python, language: 'python', problem: problems[0].statement, problemId: problems[0].id });
  const [state, setState] = useState<State>({ status: 'empty' });
  const [testState, setTestState] = useState<TestState>({ status: 'idle' });
  const [page, setPage] = useState<'home' | 'workspace'>('home');
  const [feature, setFeature] = useState<FeatureId | null>(null);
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
  const testsStale = testState.status === 'success' && JSON.stringify(testState.input) !== JSON.stringify(input);
  const findings = useMemo(() => state.status === 'success' && !stale ? state.data.bugs : [], [state, stale]);
  const sessionStatus = state.status === 'loading' ? 'Review in progress' : state.status === 'error' ? 'Review interrupted' : state.status === 'success' ? 'Review available' : 'Ready to analyze';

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
      setState({ status: 'success', data, input: snapshot });
      persist([{ id: `${Date.now()}`, schemaVersion: 3, createdAt: new Date().toISOString(), input: snapshot, result: data }, ...history]);
      if (window.matchMedia('(max-width: 1180px)').matches) {
        window.setTimeout(() => resultsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 50);
      }
    } catch { setState({ status: 'error', message: 'Something went wrong. Try again.' }); }
  }

  function changeLanguage(language: Language) {
    const problem = getProblem(input.problemId);
    const untouched = problem && input.code === problem.solutions[input.language];
    setInput({ ...input, language, code: untouched ? problem.solutions[language] : input.code });
  }

  function changeProblem(id: string) {
    const problem = getProblem(id);
    const previous = getProblem(input.problemId);
    const referenceLoaded = previous && input.code === previous.solutions[input.language];
    setInput(current => ({
      ...current,
      problemId: problem?.id,
      problem: problem?.statement ?? '',
      code: referenceLoaded && problem ? problem.solutions[current.language] : current.code,
    }));
  }

  async function runTests() {
    if (!input.problemId) {
      setTestState({ status: 'error', message: 'Select a problem from the catalog to use its test cases.' });
      return;
    }
    const snapshot = { ...input };
    setTestState({ status: 'loading' });
    const result = await executeTests(snapshot);
    if (!result.ok) {
      setTestState({ status: 'error', message: result.error.message });
      return;
    }
    setTestState({ status: 'success', cases: result.data.cases, input: snapshot });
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

  function navigate(nextPage: 'home' | 'workspace') {
    setPage(nextPage);
    window.scrollTo(0, 0);
  }

  if (page === 'home') return <LandingPage onStart={() => navigate('workspace')} />;
  const selectedFeature = FEATURES.find(item => item.id === feature);

  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="topbar-inner">
          <a className="brand" href="#home" aria-label="BigO-Check home" onClick={e => { e.preventDefault(); navigate('home'); }}>
            <span className="brand-mark"><Icon name="brand" size={25} /></span>
            <span className="brand-copy"><strong>BigO<span>·</span>Check</strong><small>ALGORITHM INTELLIGENCE</small></span>
          </a>
          <span className="topbar-divider" aria-hidden="true" />
          <div className="workspace-context"><span>WORKSPACE</span><strong>Code analysis</strong></div>
          <div className="topbar-actions">
            <span className="engine-pill"><i aria-hidden="true" /> Server API</span>
            <button className="icon-button" type="button" aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'} title={theme === 'dark' ? 'Light theme' : 'Dark theme'} onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}>
              <Icon name={theme === 'dark' ? 'sun' : 'moon'} size={17} />
            </button>
            <button className="history-button" type="button" onClick={() => setDrawer(true)}>
              <Icon name="history" size={16} /><span>History</span><span className="count">{history.length}</span>
            </button>
          </div>
        </div>
      </header>

      {notice && <div className="toast" role="status" aria-live="polite">{notice}</div>}

      <main id="workspace" className="app-main">
        <section className="page-intro">
          <div className="intro-copy">
            <p className="intro-kicker"><span /> YOUR ALGORITHM WORKSPACE</p>
            <h1>Make sense of <span>every line.</span></h1>
            <p>Write, analyze, and learn from your code in one focused workspace.</p>
          </div>
          <aside className="session-card" aria-label="Workspace status">
            <div className={`session-status ${state.status}`}>
              <span className="status-orb" aria-hidden="true" />
              <div><small>SESSION STATUS</small><strong>{sessionStatus}</strong></div>
            </div>
            <div className="session-meta"><span>{input.language === 'cpp' ? 'C++' : input.language.toUpperCase()}</span><span>·</span><span>LOCAL SESSION</span></div>
          </aside>
        </section>

        <div className="workspace-grid">
          <div className="editor-column">
            <CodeInput input={input} theme={theme} findings={findings} focusLine={focusLine}
              onChange={p => setInput(v => ({ ...v, ...p, ...(p.problem !== undefined && p.problem !== getProblem(v.problemId)?.statement ? { problemId: undefined } : {}) }))} onLanguage={changeLanguage} onProblem={changeProblem}
              onSample={() => {
                const problem = getProblem(input.problemId);
                if (!problem) return notify('Choose a catalog problem to load its matching reference code.');
                setInput(v => ({ ...v, code: problem.solutions[v.language] }));
                notify(`${problem.title} reference code loaded.`);
              }}
              onClear={clearEditor} onNotify={notify} />
            <button className="analyze-button" type="button" disabled={state.status === 'loading' || !input.code.trim()} onClick={run}>
              {state.status === 'loading' ? <><span className="spinner" /> Reviewing your code…</> : <><Icon name="play" size={15} /> Analyze code</>}
              {!input.code.trim() && <span className="button-shortcut">ADD CODE TO CONTINUE</span>}
            </button>
            <button className="test-run-button" type="button" disabled={testState.status === 'loading' || !input.code.trim()} onClick={runTests}>
              {testState.status === 'loading' ? <><span className="spinner" /> Running problem tests…</> : 'Run problem test cases'}
            </button>
            <div className="editor-meta">
              <span><i className="privacy-dot" /> Analysis uses the configured AI; tests use configured Judge0</span>
              <label className="simulate-toggle"><input type="checkbox" checked={simulate} onChange={e => setSimulate(e.target.checked)} /> Test error state</label>
            </div>
          </div>

          <section ref={resultsRef} className="results-column" aria-label="Analysis">
            {!feature ? (
              <div className="feature-selection">
                <div className="feature-selection-heading">
                  <div><p className="eyebrow">YOUR TOOLKIT</p><h2>Choose what to explore</h2><p>Analysis, problem-specific solutions, and sandbox testing.</p></div>
                  {state.status === 'success' && <span className="success-chip"><i /> Analysis ready</span>}
                </div>
                {state.status === 'success' && <article className="review-summary">
                  <div className="review-summary-icon"><Icon name="overview" size={17} /></div>
                  <div className="review-summary-content">
                    <p className="eyebrow">QUICK REVIEW</p><h3>{state.data.summary}</h3>
                    <div className="review-summary-metrics"><span>Time <strong>{state.data.submitted.time}</strong></span><span>Space <strong>{state.data.submitted.space}</strong></span><span>{state.data.bugs.length} findings</span></div>
                    <details className="summary-assumptions"><summary>Review assumptions ({state.data.assumptions.length})</summary><ul>{state.data.assumptions.map(item => <li key={item}>{item}</li>)}</ul></details>
                  </div>
                </article>}
                <div className="feature-grid">
                  {FEATURES.map((item, index) => (
                    <button key={item.id} className={`feature-card feature-card-${index + 1}`} type="button" onClick={() => setFeature(item.id)}>
                      <span className="feature-card-icon"><Icon name={item.icon} size={19} /></span>
                      <span className="feature-card-copy"><strong>{item.label}</strong><small>{item.description}</small></span>
                      <Icon name="arrow" size={15} />
                    </button>
                  ))}
                </div>
                {state.status === 'error' ? <div className="error-state feature-error" role="alert">
                  <div className="error-icon">!</div>
                  <div><p className="eyebrow">ANALYSIS UNAVAILABLE</p><h3>This submission was not analyzed.</h3><p>{state.message}</p></div>
                  <button className="button secondary" type="button" onClick={run}><Icon name="refresh" size={15} /> Try again</button>
                </div> : state.status !== 'success' && <div className="feature-selection-note"><Icon name="sample" size={15} /><span>Analyze your code to unlock detailed findings and explanations.</span><button type="button" onClick={run} disabled={state.status === 'loading' || !input.code.trim()}>Analyze now <Icon name="arrow" size={13} /></button></div>}
              </div>
            ) : (
              <div id="analysis-panel" role="region" aria-live="polite" className="results-panel">
                <div className="results-heading">
                  <div>
                    <button className="back-to-tools" type="button" onClick={() => setFeature(null)}><Icon name="arrow" size={14} /> All tools</button>
                    <p className="eyebrow">ANALYSIS MODULE</p>
                    <h2>{selectedFeature?.label}</h2>
                    <p>{selectedFeature?.description}</p>
                  </div>
                  {state.status === 'success' && feature !== 'tests' && (
                    <div className="toolbar-actions">
                      <button className="button ghost" type="button" onClick={copyAnalysis}><Icon name="copy" size={15} /> Copy result</button>
                      <button className="button ghost" type="button" onClick={exportAnalysis}><Icon name="download" size={15} /> Export JSON</button>
                      <button className="button secondary" type="button" onClick={run}><Icon name="refresh" size={15} /> Re-run</button>
                    </div>
                  )}
                </div>
                {feature === 'tests' ? (
                  <TestCases
                    status={testState.status}
                    cases={testState.status === 'success' ? testState.cases : undefined}
                    error={testState.status === 'error' ? testState.message : undefined}
                    stale={testsStale}
                    onRun={runTests}
                  />
                ) : <>
                {state.status === 'empty' && <div className="feature-empty"><div className="empty-icon"><Icon name={selectedFeature?.icon ?? 'overview'} size={25} /></div><h3>Start with an analysis</h3><p>Your code is preserved in the editor. Run an analysis to see this tool’s results.</p><button className="button primary" type="button" onClick={run}><Icon name="play" size={14} /> Analyze code</button></div>}
                {state.status === 'loading' && <div className="loading-state" role="status"><span className="sr-only">Analyzing code</span>{[0, 1, 2].map(i => <div key={i} className="skeleton-card"><span /><span /><span /></div>)}</div>}
                {state.status === 'error' && <div className="error-state" role="alert"><div className="error-icon">!</div><div><p className="eyebrow">ANALYSIS INTERRUPTED</p><h3>We couldn’t complete the review.</h3><p>{state.message}</p></div><button className="button secondary" type="button" onClick={run}><Icon name="refresh" size={15} /> Try again</button></div>}
                {state.status === 'success' && <>
                  <div className="result-notices">
                    <span className="success-chip"><i /> Review complete</span>
                    {stale && <p className="stale-warning">Your code changed. Re-run the analysis to refresh these results.</p>}
                  </div>
                  <ErrorBoundary key={`${feature}-${state.input.code}`}>
                    {feature === 'bug' && <BugAudit findings={state.data.bugs} onLine={line => !stale && setFocusLine({ line, at: Date.now() })} onNotify={notify} />}
                    {feature === 'optimizer' && <Solutions data={state.data} problem={getProblem(state.input.problemId)} submittedCode={state.input.code} onNotify={notify} onLoad={code => { setInput(v => ({ ...v, code })); notify('Solution loaded into the editor.'); }} />}
                    {feature === 'complexity' && <Radar radar={state.data.radar} submitted={state.data.submitted} problem={getProblem(state.input.problemId)} mode="complexity" />}
                    {feature === 'flowchart' && <Flowchart flow={state.data.flowchart} theme={theme} onNotify={notify} />}
                    {feature === 'tutor' && <Topics topics={state.data.topics} />}
                    {feature === 'interview' && <Radar radar={state.data.radar} submitted={state.data.submitted} mode="interview" />}
                  </ErrorBoundary>
                </>}
                </>}
              </div>
            )}
          </section>
        </div>
      </main>

      {drawer && <HistoryDrawer entries={history} onClose={() => setDrawer(false)}
        onDelete={id => { persist(history.filter(e => e.id !== id)); notify('History entry deleted.'); }}
        onClear={() => persist([])}
        onOpen={e => { setInput(e.input); setState(e.legacy ? { status: 'empty' } : { status: 'success', data: e.result, input: e.input }); setFeature(null); setDrawer(false); notify(e.legacy ? 'Saved code restored. Analyze it to generate current AI results.' : 'History entry restored.'); }} />}

      {confirmClear && (
        <div className="dialog-backdrop" role="presentation" onMouseDown={e => e.target === e.currentTarget && setConfirmClear(false)}>
          <div className="confirm-dialog" role="dialog" aria-modal="true" aria-labelledby="clear-title" onKeyDown={e => e.key === 'Escape' && setConfirmClear(false)}>
            <p className="dialog-icon" aria-hidden="true">⌫</p>
            <h2 id="clear-title">Clear the editor?</h2>
            <p>This removes the current code and problem statement. This action cannot be undone.</p>
            <div className="dialog-actions">
              <button className="button secondary" type="button" autoFocus onClick={() => setConfirmClear(false)}>Cancel</button>
              <button className="button destructive" type="button" onClick={() => { setInput(v => ({ ...v, code: '', problem: '', problemId: undefined })); setConfirmClear(false); notify('Editor cleared.'); }}>Clear editor</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
