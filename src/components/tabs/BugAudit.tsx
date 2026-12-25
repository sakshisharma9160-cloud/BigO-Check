import type { Finding } from '../../../shared/types';
const KIND = { confirmed: ['Confirmed error', 'border-l-bad', 'text-bad'], likely_bug: ['Likely bug', 'border-l-warn', 'text-warn'], improvement: ['Potential improvement', 'border-l-info', 'text-info'] } as const;
export default function BugAudit({ findings, onLine }: { findings: Finding[]; onLine: (n: number) => void }) {
  if (!findings.length) return <p className="card">No issues found. This does not prove the code is correct.</p>;
  return <div className="space-y-3">{findings.map((f, i) => {
    const [label, border, text] = KIND[f.certainty];
    return (
      <details key={i} open={i === 0} className={`card border-l-4 ${border}`}>
        <summary className="cursor-pointer"><span className={`mr-2 text-sm font-semibold ${text}`}>{label}</span>{f.title}</summary>
        <div className="mt-3 space-y-2 text-sm">
          {f.line > 0 ? <button className="btn font-mono" onClick={() => onLine(f.line)}>Go to line {f.line}</button> : <p className="text-mute">Line not found in this code.</p>}
          <p>{f.explanation}</p>
          {f.failingInput && <p><b>Failing input:</b> <code className="font-mono">{f.failingInput}</code></p>}
          <p><b>Fix:</b> {f.fix}</p>
        </div>
      </details>);
  })}</div>;
}
