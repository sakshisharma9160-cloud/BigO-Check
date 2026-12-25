import type { Analysis } from '../../../shared/types';
import { copyText } from '../../lib/clipboard';
const VERDICT = { good_as_is: 'Good as is', better_exists: 'A better approach exists', depends_on_constraints: 'Depends on constraints' };
export default function Solutions({ data, onNotify, onLoad }: { data: Analysis; onNotify: (message: string) => void; onLoad: (code: string) => void }) {
  const s = data.submitted;
  async function copyCode(code: string) {
    const copied = await copyText(code);
    onNotify(copied ? 'Solution copied to clipboard.' : 'Clipboard unavailable.');
  }
  const rows = [{ name: 'Your code', time: s.time, space: s.space, pros: '', cons: '', tradeoffs: s.verdictReason },
    ...data.solutions.map(x => ({ ...x, name: x.kind === 'optimal' ? `${x.name} (recommended)` : x.name }))];
  return (
    <div className="space-y-3">
      <div className="verdict-card">
        <div><p className="eyebrow">Recommendation</p><h2>{VERDICT[s.verdict]}</h2><p>{s.verdictReason}</p></div>
        <div className="complexity-pills"><span>Time <strong>{s.time}</strong></span><span>Space <strong>{s.space}</strong></span></div>
      </div>
      <div className="assumption-strip"><b>Assumptions</b>{data.assumptions.map(a => <span key={a}>{a}</span>)}</div>
      <div className="comparison-wrap">
        <table className="comparison-table">
          <thead><tr>{['Approach', 'Time', 'Space', 'Advantages', 'Disadvantages'].map(h => <th key={h}>{h}</th>)}</tr></thead>
          <tbody>{rows.map(r => <tr key={r.name}>{[r.name, r.time, r.space, r.pros || 'See verdict', r.cons || 'See verdict'].map((c, i) => <td key={i}>{c}</td>)}</tr>)}</tbody>
        </table>
      </div>
      {data.solutions.map((x, i) => (
        <details key={x.name} open={i === 0} className="solution-card">
          <summary><span className={x.kind === 'optimal' ? 'recommended-badge' : 'alternative-badge'}>{x.kind === 'optimal' ? 'Recommended' : 'Alternative'}</span><strong>{x.name}</strong><span className="solution-complexity">{x.time} / {x.space}</span></summary>
          <div className="solution-body">
            <p>{x.explanation}</p><pre className="code"><code>{x.code}</code></pre><p>{x.reasoning}</p>
            <div className="solution-actions"><button className="button ghost" type="button" onClick={() => copyCode(x.code)}>Copy code</button><button className="button primary" type="button" onClick={() => onLoad(x.code)}>Load into editor</button></div>
          </div>
        </details>))}
    </div>
  );
}
