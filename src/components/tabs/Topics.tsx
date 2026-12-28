import { useState } from 'react';
import type { Analysis } from '../../../shared/types';

function Topic({ topic }: { topic: Analysis['topics'][number] }) {
  const [open, setOpen] = useState(false);
  const list = (title: string, items: string[]) => <div><b>{title}</b><ul className="list-disc pl-5">{items.map(x => <li key={x}>{x}</li>)}</ul></div>;
  return (
    <article className="topic-card">
      <div className="topic-heading"><div><p className="eyebrow">Concept</p><h3>{topic.name}</h3></div><span className="topic-badge">In this analysis</span></div>
      <p>{topic.why}</p><p className="topic-signal"><b>How to spot it:</b> {topic.signal}</p>
      <button className="button ghost" type="button" aria-expanded={open} onClick={() => setOpen(value => !value)}>{open ? 'Hide explanation' : 'Explain concept'}</button>
      {open && 'definition' in topic && <div className="topic-details">
        <p><b>Definition</b>{topic.definition}</p><p><b>In plain words</b>{topic.simple}</p><p><b>Why here</b>{topic.whyHere}</p>
        <div><b>How it works</b><ol>{topic.steps.map(s => <li key={s}>{s}</li>)}</ol></div>
        <p><b>Example</b>{topic.example}</p>{list('Common mistakes', topic.mistakes)}{list('Learn next', topic.learnNext)}
      </div>}
      {open && !('definition' in topic) && <p className="topic-details" role="note">This saved result predates live tutor explanations. Load its code and analyze it again to generate a current explanation.</p>}
    </article>
  );
}
export default function Topics({ topics }: { topics: Analysis['topics'] }) {
  return <div className="space-y-3">{topics.map(t => <Topic key={t.name} topic={t} />)}</div>;
}
