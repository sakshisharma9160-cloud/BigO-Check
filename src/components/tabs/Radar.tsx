import type { Analysis } from '../../../shared/types';
export default function Radar({ radar, submitted, mode = 'all' }: { radar: Analysis['radar']; submitted: Analysis['submitted']; mode?: 'complexity' | 'interview' | 'all' }) {
  return (
    <div className="radar-layout">
      {mode !== 'interview' && <div className="complexity-grid">
        <article><p>Time complexity</p><strong>{submitted.time}</strong><span>{submitted.reasoning}</span></article>
        <article><p>Space complexity</p><strong>{submitted.space}</strong><span>Auxiliary memory used by the submitted approach.</span></article>
      </div>}
      {mode !== 'complexity' && <>
        <div className="interview-card"><p className="eyebrow">Interview pitch</p><p>{radar.pitch}</p></div>
        <div className="followups-card"><h2>Likely follow-up questions</h2>
          {radar.followUps.map(f => <details key={f.question}><summary>{f.question}</summary><p>{f.answerHint}</p></details>)}
        </div>
        <div className="edge-card"><h2>Edge cases to mention</h2><ul>{radar.edgeCasesToMention.map(e => <li key={e}>{e}</li>)}</ul></div>
      </>}
    </div>
  );
}
