import type { Analysis } from '../../../shared/types';
import type { DsaProblem } from '../../../shared/problems';
export default function Radar({ radar, submitted, problem, mode = 'all' }: { radar: Analysis['radar']; submitted: Analysis['submitted']; problem?: DsaProblem; mode?: 'complexity' | 'interview' | 'all' }) {
  return (
    <div className="radar-layout">
      {mode !== 'interview' && <div className="complexity-grid">
        <article><p>Submitted time estimate</p><strong>{submitted.time}</strong><span>{submitted.reasoning}</span></article>
        <article><p>Submitted auxiliary space estimate</p><strong>{submitted.space}</strong><span>Based on the submitted approach; not a benchmark.</span></article>
        {problem && <>
          <article><p>{problem.title} expected time</p><strong>{problem.time}</strong><span>Reference complexity for the standard optimal approach.</span></article>
          <article><p>Expected auxiliary space</p><strong>{problem.space}</strong><span>Reference complexity for the standard optimal approach.</span></article>
        </>}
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
