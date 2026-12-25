import { useState } from 'react';
import type { Analysis, Concept } from '../../../shared/types';
import { explain } from '../../lib/api';

function Topic({ topic }: { topic: Analysis['topics'][number] }) {
  const [c, setC] = useState<Concept | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [open, setOpen] = useState(false);
  async function toggle() {
    setOpen(!open);
    if (c || busy) return;
    setBusy(true); setError('');
    const r = await explain(topic.name);
    if (r.ok) setC(r.data); else setError(r.error.message);
    setBusy(false);
  }
  const list = (title: string, items: string[]) => <div><b>{title}</b><ul className="list-disc pl-5">{items.map(x => <li key={x}>{x}</li>)}</ul></div>;
  return (
    <article className="topic-card">
      <div className="topic-heading"><div><p className="eyebrow">Concept</p><h3>{topic.name}</h3></div><span className="topic-badge">In this analysis</span></div>
      <p>{topic.why}</p><p className="topic-signal"><b>How to spot it:</b> {topic.signal}</p>
      <button className="button ghost" type="button" aria-expanded={open} onClick={toggle}>{open ? 'Hide explanation' : 'Explain concept'}</button>
      {open && busy && <p role="status" className="topic-loading">Loading explanation…</p>}
      {open && error && <p role="alert" className="topic-error">{error}</p>}
      {open && c && <div className="topic-details">
        <p><b>Definition</b>{c.definition}</p><p><b>In plain words</b>{c.simple}</p><p><b>Why here</b>{c.whyHere}</p>
        <div><b>How it works</b><ol>{c.steps.map(s => <li key={s}>{s}</li>)}</ol></div>
        <p><b>Example</b>{c.example}</p>{list('Common mistakes', c.mistakes)}{list('Learn next', c.learnNext)}
      </div>}
    </article>
  );
}
export default function Topics({ topics }: { topics: Analysis['topics'] }) {
  return <div className="space-y-3">{topics.map(t => <Topic key={t.name} topic={t} />)}</div>;
}
