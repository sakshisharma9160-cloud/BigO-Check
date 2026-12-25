import type { Analysis } from '../../../shared/types';
const VERDICT = { good_as_is: 'Good as is', better_exists: 'A better approach exists', depends_on_constraints: 'Depends on constraints' };
export default function Solutions({ data }: { data: Analysis }) {
  const s = data.submitted;
  const rows = [{ name: 'Your code', time: s.time, space: s.space, pros: '', cons: '', tradeoffs: s.verdictReason },
    ...data.solutions.map(x => ({ ...x, name: x.kind === 'optimal' ? `${x.name} (recommended)` : x.name }))];
  return (
    <div className="space-y-3">
      <div className="card text-sm"><b>Assumptions</b><ul className="list-disc pl-5">{data.assumptions.map(a => <li key={a}>{a}</li>)}</ul></div>
      <div className="card space-y-2 text-sm">
        <h3 className="text-base font-semibold">{VERDICT[s.verdict]}</h3><p>{s.verdictReason}</p>
        <p>Estimated time <code className="font-mono text-accent">{s.time}</code>, space <code className="font-mono text-accent">{s.space}</code>. {s.reasoning}</p>
        {s.inefficiencies.map(i => <p key={i.line}>Line {i.line}: {i.note}</p>)}
      </div>
      <div className="card overflow-x-auto">
        <table className="w-full min-w-[560px] text-left text-sm">
          <thead><tr>{['Approach', 'Time', 'Space', 'Advantages', 'Disadvantages', 'Trade-off'].map(h => <th key={h} className="border-b border-line p-2">{h}</th>)}</tr></thead>
          <tbody>{rows.map(r => <tr key={r.name} className="align-top">{[r.name, r.time, r.space, r.pros || 'See verdict', r.cons || 'See verdict', r.tradeoffs].map((c, i) => <td key={i} className="border-b border-line p-2">{c}</td>)}</tr>)}</tbody>
        </table>
      </div>
      {data.solutions.map((x, i) => (
        <details key={x.name} open={i === 0} className="card">
          <summary className="cursor-pointer font-semibold">{x.kind === 'optimal' ? 'Recommended' : 'Alternative'}: {x.name}</summary>
          <div className="mt-3 space-y-2 text-sm">
            <p>{x.explanation}</p><pre className="code"><code>{x.code}</code></pre><p>{x.reasoning}</p>
            <button className="btn" onClick={() => navigator.clipboard?.writeText(x.code).catch(() => {})}>Copy code</button>
          </div>
        </details>))}
    </div>
  );
}
