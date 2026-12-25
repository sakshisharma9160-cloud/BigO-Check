import type { Analysis } from '../../../shared/types';
export default function Radar({ radar }: { radar: Analysis['radar'] }) {
  return (
    <div className="space-y-3 text-sm">
      <div className="card"><h3 className="mb-2 text-base font-semibold">How to explain it in an interview</h3><p className="max-w-prose leading-7">{radar.pitch}</p></div>
      <div className="card space-y-2"><h3 className="text-base font-semibold">Likely follow-up questions</h3>
        {radar.followUps.map(f => <details key={f.question}><summary className="cursor-pointer">{f.question}</summary><p className="mt-1 pl-4 text-mute">{f.answerHint}</p></details>)}
      </div>
      <div className="card"><h3 className="mb-1 text-base font-semibold">Edge cases to say aloud</h3><ul className="list-disc pl-5">{radar.edgeCasesToMention.map(e => <li key={e}>{e}</li>)}</ul></div>
    </div>
  );
}
