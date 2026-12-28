import type { HistoryEntry } from '../../shared/types';
import { useEffect, useRef, useState } from 'react';
interface Props { entries: HistoryEntry[]; onOpen: (e: HistoryEntry) => void; onDelete: (id: string) => void; onClear: () => void; onClose: () => void }
export default function HistoryDrawer({ entries, onOpen, onDelete, onClear, onClose }: Props) {
  const [pendingDelete, setPendingDelete] = useState<string | null>(null);
  const [confirmClear, setConfirmClear] = useState(false);
  const closeRef = useRef<HTMLButtonElement>(null);
  useEffect(() => { closeRef.current?.focus(); }, []);
  return (
    <div className="drawer-backdrop" onMouseDown={e => e.target === e.currentTarget && onClose()} onKeyDown={e => e.key === 'Escape' && onClose()}>
      <aside role="dialog" aria-modal="true" aria-label="Analysis history" className="history-drawer" onMouseDown={e => e.stopPropagation()}>
        <div className="drawer-header"><div><p className="eyebrow">Workspace</p><h2>Analysis history</h2></div><button ref={closeRef} type="button" className="icon-button" aria-label="Close history" onClick={onClose}>×</button></div>
        {!entries.length && <div className="history-empty"><div aria-hidden="true">↶</div><h3>No saved analyses</h3><p>Analyze code and it will appear here.</p></div>}
        {entries.map(e => (
          <div key={e.id} className="history-entry">
            <div className="history-entry-main"><span className="language-badge">{e.input.language === 'cpp' ? 'C++' : 'PY'}</span><div><p>{e.input.code.split('\n').find(l => l.trim()) || 'Empty code'}</p><small>{new Date(e.createdAt).toLocaleString()}</small>{e.legacy && <small>Saved before live AI analysis; rerun for current results.</small>}</div></div>
            <div className="history-entry-actions"><button type="button" className="button ghost" onClick={() => onOpen(e)}>{e.legacy ? 'Load code' : 'Open'}</button><button type="button" className="button ghost destructive-text" onClick={() => setPendingDelete(e.id)}>Delete</button></div>
          </div>
        ))}
        {entries.length > 0 && <button type="button" className="button destructive clear-history" onClick={() => setConfirmClear(true)}>Clear all history</button>}
      </aside>
      {(pendingDelete || confirmClear) && (
        <div className="nested-confirm" role="presentation">
          <div className="confirm-dialog" role="dialog" aria-modal="true" aria-labelledby="history-confirm-title">
            <h2 id="history-confirm-title">{pendingDelete ? 'Delete this analysis?' : 'Clear all history?'}</h2>
            <p>{pendingDelete ? 'This history entry will be removed.' : 'All saved analyses in this browser will be removed.'}</p>
            <div className="dialog-actions"><button type="button" className="button secondary" autoFocus onClick={() => { setPendingDelete(null); setConfirmClear(false); }}>Cancel</button><button type="button" className="button destructive" onClick={() => { if (pendingDelete) onDelete(pendingDelete); if (confirmClear) onClear(); setPendingDelete(null); setConfirmClear(false); }}>{pendingDelete ? 'Delete' : 'Clear all'}</button></div>
          </div>
        </div>
      )}
    </div>
  );
}
