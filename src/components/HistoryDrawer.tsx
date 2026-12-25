import type { HistoryEntry } from '../../shared/types';
interface Props { entries: HistoryEntry[]; onOpen: (e: HistoryEntry) => void; onDelete: (id: string) => void; onClear: () => void; onClose: () => void }
export default function HistoryDrawer({ entries, onOpen, onDelete, onClear, onClose }: Props) {
  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/50" onClick={onClose} onKeyDown={e => e.key === 'Escape' && onClose()}>
      <aside role="dialog" aria-modal="true" aria-label="Learning history" className="h-full w-full max-w-sm space-y-3 overflow-y-auto border-l border-line bg-bg p-4" onClick={e => e.stopPropagation()}>
        <div className="flex items-center justify-between"><h2 className="text-lg font-semibold">Learning history</h2><button autoFocus className="btn" onClick={onClose}>Close</button></div>
        {!entries.length && <p className="text-mute">No saved analyses yet. Analyze some code and it appears here.</p>}
        {entries.map(e => (
          <div key={e.id} className="card">
            <p className="truncate font-mono text-sm">{e.input.code.split('\n').find(l => l.trim())}</p>
            <p className="text-xs text-mute">{e.input.language === 'cpp' ? 'C++' : 'Python'}, {new Date(e.createdAt).toLocaleString()}</p>
            <div className="mt-2 flex gap-2"><button className="btn" onClick={() => onOpen(e)}>Open</button><button className="btn" onClick={() => onDelete(e.id)}>Delete</button></div>
          </div>
        ))}
        {entries.length > 0 && <button className="btn text-bad" onClick={onClear}>Clear all history</button>}
      </aside>
    </div>
  );
}
