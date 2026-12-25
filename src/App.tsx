import { useEffect, useMemo, useState } from 'react';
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
import { loadHistory, saveHistory } from './lib/history';
import { syntaxCheck } from './lib/syntaxCheck';

const TABS = ['Bug Audit', 'Optimal & Alternate Solutions', 'Flowchart', 'Topics Breakdown', 'Interview Radar'];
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
  useEffect(() => { document.documentElement.dataset.theme = theme; }, [theme]);

  const stale = state.status === 'success' && JSON.stringify(state.input) !== JSON.stringify(input);
  const findings = useMemo(() => state.status === 'success' && !stale ? state.data.bugs : [], [state, stale]);
  const isDemoMismatch = state.status === 'success' && state.input.code.trim() !== SAMPLES.python.trim();

  function persist(list: HistoryEntry[]) {
    const saved = saveHistory(list);
    setNotice(saved ? '' : 'Browser storage is unavailable, so history will not survive a reload.');
    setHistory(saved ?? list);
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
    } catch { setState({ status: 'error', message: 'Something went wrong. Try again.' }); }
  }

  function changeLanguage(language: Language) {
    const untouched = Object.values(SAMPLES).includes(input.code);
    setInput({ ...input, language, code: untouched ? SAMPLES[language] : input.code });
  }

  return (
    <div className="mx-auto max-w-[1500px] p-3 sm:p-5">
      <header className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div><h1 className="font-mono text-2xl font-bold">BigO-Check</h1><p className="text-sm text-mute">Code review companion</p></div>
        <div className="flex gap-2">
          <button className="btn" onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}>{theme === 'dark' ? 'Light theme' : 'Dark theme'}</button>
          <button className="btn" onClick={() => setDrawer(true)}>Learning history ({history.length})</button>
        </div>
      </header>
      {notice && <p role="alert" className="mb-3 text-warn">{notice}</p>}
      <main className="grid items-start gap-4 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
        <div className="space-y-3">
          <CodeInput input={input} theme={theme} findings={findings} focusLine={focusLine} onChange={p => setInput(v => ({ ...v, ...p }))} onLanguage={changeLanguage} />
          <button className="w-full cursor-pointer rounded-md bg-accent px-4 py-3 font-semibold text-bg disabled:opacity-50" disabled={state.status === 'loading'} onClick={run}>{state.status === 'loading' ? 'Analyzing…' : 'Analyze Code'}</button>
          <div className="flex flex-wrap justify-between gap-2 text-xs text-mute">
            <span>Demo mode: your code stays in this browser.</span>
            <label><input type="checkbox" checked={simulate} onChange={e => setSimulate(e.target.checked)} /> Simulate a failure</label>
          </div>
        </div>
        <section className="min-w-0" aria-label="Analysis">
          <div role="tablist" className="mb-3 flex overflow-x-auto border-b border-line">
            {TABS.map((t, i) => <button key={t} role="tab" aria-selected={tab === i} onClick={() => setTab(i)} className={`cursor-pointer whitespace-nowrap border-b-2 px-3 py-2 text-sm ${tab === i ? 'border-accent text-ink' : 'border-transparent text-mute'}`}>{t}</button>)}
          </div>
          <div role="tabpanel" aria-live="polite" className="space-y-3">
            {state.status === 'empty' && <p className="card">No analysis yet. A sample with a bug is loaded: select Analyze Code to see the review.</p>}
            {state.status === 'loading' && <div role="status" className="space-y-3"><span className="sr-only">Analyzing</span>{[0, 1, 2].map(i => <div key={i} className="card h-24 animate-pulse" />)}</div>}
            {state.status === 'error' && <div role="alert" className="card space-y-2 border-bad"><p>{state.message}</p><button className="btn" onClick={run}>Try again</button></div>}
            {state.status === 'success' && <>
              <div className="text-sm">
                <p className="text-mute">AI-style sample output. Code has not been run.</p>
                {isDemoMismatch && <p className="text-warn">Demo data: these results describe the Python two_sum sample, not your code.</p>}
                {stale && <p className="text-warn">Your input changed. Analyze again to refresh these results.</p>}
              </div>
              <p>{state.data.summary}</p>
              <ErrorBoundary key={`${tab}-${state.input.code}`}>
                {tab === 0 && <BugAudit findings={state.data.bugs} onLine={line => !stale && setFocusLine({ line, at: Date.now() })} />}
                {tab === 1 && <Solutions data={state.data} />}
                {tab === 2 && <Flowchart flow={state.data.flowchart} theme={theme} />}
                {tab === 3 && <Topics topics={state.data.topics} />}
                {tab === 4 && <Radar radar={state.data.radar} />}
              </ErrorBoundary>
            </>}
          </div>
        </section>
      </main>
      {drawer && <HistoryDrawer entries={history} onClose={() => setDrawer(false)} onDelete={id => persist(history.filter(e => e.id !== id))} onClear={() => persist([])}
        onOpen={e => { setInput(e.input); setState({ status: 'success', data: e.result, input: e.input }); setTab(0); setDrawer(false); }} />}
    </div>
  );
}
