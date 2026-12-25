import { useEffect, useState } from 'react';
import type { Flow } from '../../../shared/types';
import { isValidFlow, toMermaid } from '../../lib/toMermaid';

export default function Flowchart({ flow, theme }: { flow: Flow; theme: string }) {
  const [svg, setSvg] = useState('');
  const [failed, setFailed] = useState(false);
  const [zoom, setZoom] = useState(1);
  useEffect(() => {
    let live = true;
    setSvg(''); setFailed(false);
    (async () => {
      try {
        if (!isValidFlow(flow)) throw new Error('invalid flow');
        const mermaid = (await import('mermaid')).default;
        mermaid.initialize({ startOnLoad: false, securityLevel: 'strict', suppressErrorRendering: true, theme: theme === 'dark' ? 'dark' : 'default' });
        const out = await mermaid.render(`m${Math.random().toString(36).slice(2)}`, toMermaid(flow));
        if (live) setSvg(out.svg);
      } catch { if (live) setFailed(true); }
    })();
    return () => { live = false; };
  }, [flow, theme]);

  if (failed) return <div className="card"><p className="mb-2 text-warn">The diagram could not be drawn. Here are its steps.</p><ol className="list-decimal pl-5">{flow.nodes.map(n => <li key={n.id}>{n.label}</li>)}</ol></div>;
  if (!svg) return <p className="card animate-pulse" role="status">Drawing flowchart…</p>;
  return (
    <div className="card space-y-2">
      <div className="flex gap-2"><button className="btn" onClick={() => setZoom(z => Math.max(0.5, z - 0.25))}>Zoom out</button><button className="btn" onClick={() => setZoom(z => Math.min(2.5, z + 0.25))}>Zoom in</button></div>
      <div className="max-h-[70vh] overflow-auto"><div style={{ width: `${zoom * 100}%` }} dangerouslySetInnerHTML={{ __html: svg }} /></div>
    </div>
  );
}
