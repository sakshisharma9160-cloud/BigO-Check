import type { Finding } from '../../../shared/types';
import { useState } from 'react';
import { copyText } from '../../lib/clipboard';
const KIND = { confirmed: ['Confirmed error', 'border-l-bad', 'text-bad'], likely_bug: ['Likely bug', 'border-l-warn', 'text-warn'], improvement: ['Potential improvement', 'border-l-info', 'text-info'] } as const;
export default function BugAudit({ findings, onLine, onNotify }: { findings: Finding[]; onLine: (n: number) => void; onNotify: (message: string) => void }) {
  const [filter, setFilter] = useState<'all' | Finding['certainty']>('all');
  async function copyFix(fix: string) {
    const copied = await copyText(fix);
    onNotify(copied ? 'Suggested fix copied.' : 'Clipboard unavailable.');
  }
  if (!findings.length) return <div className="empty-findings"><div aria-hidden="true">✓</div><h2>No issues found</h2><p>This does not prove the code is correct.</p></div>;
  const visible = filter === 'all' ? findings : findings.filter(f => f.certainty === filter);
  return <div className="findings">
    <div className="filter-row" aria-label="Filter findings">
      {(['all', 'confirmed', 'likely_bug', 'improvement'] as const).map(value => (
        <button type="button" key={value} className={filter === value ? 'active' : ''} onClick={() => setFilter(value)}>
          {value === 'all' ? 'All' : value === 'likely_bug' ? 'Likely bugs' : value === 'confirmed' ? 'Confirmed' : 'Improvements'}
        </button>
      ))}
    </div>
    {!visible.length && <p className="no-filter">No findings match this filter.</p>}
    {visible.map((f, i) => {
    const [label, border, text] = KIND[f.certainty];
    return (
      <details key={`${f.title}-${i}`} open={i === 0} className={`finding-card ${border}`}>
        <summary>
          <span className={`severity ${text}`}>{label}</span>
          <strong>{f.title}</strong>
          <span className="chevron" aria-hidden="true">⌄</span>
        </summary>
        <div className="finding-body">
          {f.line > 0 ? <button className="button ghost line-button" type="button" onClick={() => onLine(f.line)}>Go to line {f.line}</button> : <p className="muted">Line not found in this code.</p>}
          <p>{f.explanation}</p>
          {f.failingInput && <div className="code-note"><b>Failing input</b><code>{f.failingInput}</code></div>}
          <div className="fix-row"><div><b>Suggested fix</b><p>{f.fix}</p></div><button className="button ghost" type="button" onClick={() => copyFix(f.fix)}>Copy fix</button></div>
        </div>
      </details>);
  })}</div>;
}
