import type { TestCaseResult } from '../../lib/api';

type Props = {
  status: 'idle' | 'loading' | 'error' | 'success';
  cases?: TestCaseResult[];
  error?: string;
  stale?: boolean;
  onRun: () => void;
};

export default function TestCases({ status, cases = [], error, stale = false, onRun }: Props) {
  if (status === 'idle') return (
    <section className="test-runner">
      <p className="eyebrow">PROBLEM-SPECIFIC VALIDATION</p>
      <h3>Run the catalog edge cases</h3>
      <p>Each test uses the selected problem’s published input/output format. Code runs in the configured Judge0 sandbox, not in this browser.</p>
      <button className="button primary" type="button" onClick={onRun}>Run test cases</button>
    </section>
  );
  if (status === 'loading') return <div className="test-runner" role="status"><span className="spinner" /> Running code in the sandbox…</div>;
  if (status === 'error') return (
    <section className="test-runner" role="alert">
      <h3>Tests could not run</h3><p>{error}</p>
      <button className="button secondary" type="button" onClick={onRun}>Try again</button>
    </section>
  );

  const passed = cases.filter(test => test.status === 'passed').length;
  return (
    <div className="test-runner">
      <div className="test-summary">
        <div><p className="eyebrow">SANDBOX RESULTS</p><h3>{passed} of {cases.length} cases passed</h3></div>
        <button className="button secondary" type="button" onClick={onRun}>Run again</button>
      </div>
      {stale && <p className="stale-warning">The editor changed after these tests. Run them again to test the current code.</p>}
      <p className="test-disclaimer">Passing these representative cases does not prove correctness for every possible input.</p>
      <div className="test-case-list">
        {cases.map((test, index) => (
          <details className={`test-case ${test.status}`} key={`${test.name}-${index}`}>
            <summary><span className="test-status">{test.status === 'passed' ? 'Passed' : 'Failed'}</span><strong>{test.name}</strong></summary>
            <dl>
              <dt>Input</dt><dd><code>{test.input || '(empty)'}</code></dd>
              <dt>Expected output</dt><dd><code>{test.expected || '(empty)'}</code></dd>
              <dt>Your output</dt><dd><code>{test.actual || '(no output)'}</code></dd>
            </dl>
            {test.details && <p className="test-detail">{test.details}</p>}
          </details>
        ))}
      </div>
    </div>
  );
}
