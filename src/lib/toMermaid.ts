import type { Flow } from '../../shared/types';
const esc = (s: string) => s.slice(0, 60).replace(/\s+/g, ' ').replace(/[#"<>`|]/g, c => `#${c.charCodeAt(0)};`);

/** One start, at least one end, two labelled exits per branch, everything reachable. */
export function isValidFlow({ nodes, edges }: Flow): boolean {
  const ids = new Set(nodes.map(n => n.id));
  if (!nodes.length || nodes.length > 15 || ids.size !== nodes.length || edges.some(e => !ids.has(e.from) || !ids.has(e.to))) return false;
  const starts = nodes.filter(n => !edges.some(e => e.to === n.id));
  const ends = nodes.filter(n => !edges.some(e => e.from === n.id));
  const branchesOk = nodes.filter(n => n.shape === 'decision' || n.shape === 'loop')
    .every(n => edges.filter(e => e.from === n.id && e.label).length === 2);
  if (starts.length !== 1 || !ends.length || !branchesOk) return false;
  const seen = new Set([starts[0].id]);
  for (const id of seen) edges.filter(e => e.from === id).forEach(e => seen.add(e.to));
  return seen.size === nodes.length;
}

export function toMermaid({ nodes, edges }: Flow): string {
  const ids = new Map(nodes.map((n, i) => [n.id, `n${i}`]));
  const out = ['flowchart TD'];
  for (const n of nodes) {
    const id = ids.get(n.id)!, l = `"${esc(n.label)}"`;
    out.push(n.shape === 'loop' ? `${id}{{${l}}}` : n.shape === 'decision' ? `${id}{${l}}`
      : n.shape === 'start_end' ? `${id}([${l}])` : `${id}[${l}]`);
  }
  for (const e of edges) {
    const a = ids.get(e.from), b = ids.get(e.to);
    if (a && b) out.push(e.label ? `${a} -->|"${esc(e.label)}"| ${b}` : `${a} --> ${b}`);
  }
  return out.join('\n');
}
