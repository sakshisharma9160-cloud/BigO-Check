import { useEffect, useRef, useState } from 'react';
import type { Flow } from '../../../shared/types';
import { isValidFlow, toMermaid } from '../../lib/toMermaid';

export default function Flowchart({ flow, theme, onNotify }: { flow: Flow; theme: string; onNotify: (message: string) => void }) {
  const [svg, setSvg] = useState('');
  const [failed, setFailed] = useState(false);
  const [zoom, setZoom] = useState(1);
  const viewport = useRef<HTMLDivElement>(null);
  useEffect(() => {
    let live = true;
    setSvg(''); setFailed(false);
    (async () => {
      try {
        if (!isValidFlow(flow)) throw new Error('invalid flow');
        const mermaid = (await import('mermaid')).default;
        mermaid.initialize({
          startOnLoad: false,
          securityLevel: 'strict',
          suppressErrorRendering: true,
          theme: 'base',
          themeVariables: {
            background: theme === 'dark' ? '#09090b' : '#f5f5f7',
            primaryColor: theme === 'dark' ? '#18181b' : '#ffffff',
            primaryTextColor: theme === 'dark' ? '#fafafa' : '#18181b',
            primaryBorderColor: theme === 'dark' ? '#8b5cf6' : '#7c3aed',
            lineColor: theme === 'dark' ? '#a78bfa' : '#7c3aed',
            secondaryColor: theme === 'dark' ? '#111113' : '#f9f9fb',
            tertiaryColor: theme === 'dark' ? '#202024' : '#f0eef5',
            edgeLabelBackground: theme === 'dark' ? '#111113' : '#ffffff',
            fontFamily: 'Inter, ui-sans-serif, sans-serif',
          },
        });
        const out = await mermaid.render(`m${Math.random().toString(36).slice(2)}`, toMermaid(flow));
        if (live) setSvg(out.svg);
      } catch { if (live) setFailed(true); }
    })();
    return () => { live = false; };
  }, [flow, theme]);

  if (failed) return <div className="card"><p className="mb-2 text-warn">The diagram could not be drawn. Here are its steps.</p><ol className="list-decimal pl-5">{flow.nodes.map(n => <li key={n.id}>{n.label}</li>)}</ol></div>;
  if (!svg) return <p className="card animate-pulse" role="status">Drawing flowchart…</p>;
  function download() {
    const blob = new Blob([svg], { type: 'image/svg+xml' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'bigocheck-flowchart.svg';
    a.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 0);
    onNotify('Flowchart downloaded as SVG.');
  }
  function fitToView() {
    const diagram = viewport.current?.querySelector('svg');
    const viewBox = diagram?.viewBox.baseVal;
    if (!diagram || !viewBox?.width || !viewBox?.height || !viewport.current) {
      setZoom(1);
      return;
    }
    const availableWidth = Math.max(1, viewport.current.clientWidth - 48);
    const availableHeight = Math.max(1, viewport.current.clientHeight - 48);
    setZoom(Math.min(1, availableWidth / viewBox.width, availableHeight / viewBox.height));
  }
  async function fullscreen() {
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else await viewport.current?.parentElement?.requestFullscreen();
    } catch {
      onNotify('Fullscreen is unavailable in this browser or preview.');
    }
  }
  return (
    <div className="flow-card">
      <div className="flow-toolbar" role="toolbar" aria-label="Flowchart controls">
        <button type="button" onClick={() => setZoom(z => Math.max(0.5, z - 0.25))}>− Zoom</button>
        <button type="button" onClick={() => setZoom(z => Math.min(2.5, z + 0.25))}>+ Zoom</button>
        <button type="button" onClick={fitToView}>Fit to view</button>
        <button type="button" onClick={() => setZoom(1)}>Reset zoom</button>
        <button type="button" onClick={fullscreen}>Fullscreen</button>
        <button type="button" onClick={download}>Download SVG</button>
      </div>
      <div ref={viewport} className="flow-viewport"><div className="flow-canvas" style={{ width: `${zoom * 100}%` }} dangerouslySetInnerHTML={{ __html: svg }} /></div>
    </div>
  );
}
