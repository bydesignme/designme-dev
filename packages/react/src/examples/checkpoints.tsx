'use client';
// The animated preview from designme.dev, rebuilt from the React component: an example of driving it from your own state.
import { useRef, useState } from 'react';
import { Checkpoints, type Checkpoint } from '../components/checkpoints/Checkpoints';
import { useStory } from './useScript';

/* ---------- Checkpoints: Rename billing fields opens its files, Rewind to before is pressed, the line pulls back past it and
   its lines count back to 0 as the two newer changes go quiet; then Redo fills the line back up, and it plays again ---------- */
const CHANGES: Checkpoint[] = [
  { id: 'vat', title: 'Add VAT to invoice totals', time: '2 min', files: [{ path: 'invoice/totals.ts', add: 18, del: 4 }, { path: 'tax/rates.ts', add: 9, del: 1 }] },
  { id: 'rename', title: 'Rename billing fields', time: '5 min', files: [{ path: 'billing/fields.ts', add: 12, del: 8 }, { path: 'invoice/totals.ts', add: 3, del: 3 }] },
  { id: 'split', title: 'Split the invoice page', time: '9 min', files: [{ path: 'invoice/page.tsx', add: 6, del: 41 }, { path: 'invoice/summary.tsx', add: 38, del: 2 }] }
];

export default function CheckpointsDemo() {
  const ref = useRef<HTMLDivElement>(null);
  const [at, setAt] = useState<Checkpoint['id'] | null>(null);
  const [lit, setLit] = useState<Checkpoint['id'] | null>(null);
  const [pressed, setPressed] = useState<Checkpoint['id'] | 'redo' | null>(null);
  // the story holds while a mouse rests on the card and stops for good at your first click, key or focus inside it; whatever
  // it left lit or pressed goes dark then
  useStory(ref, async ({ wait, taken }) => {
    taken(() => { setLit(null); setPressed(null); });
    for (;;) {
      await wait(1600);
      setLit('rename');
      await wait(1800);
      setPressed('rename'); await wait(180); setPressed(null); setAt('rename');
      await wait(2000);
      setLit(null);
      await wait(2000);
      setPressed('redo'); await wait(180); setPressed(null); setAt(null);
      await wait(2200);
    }
  });
  return (
    <div ref={ref} style={{ width: '100%', maxWidth: 440 }}>
      <Checkpoints checkpoints={CHANGES} at={at} onRewind={setAt} onRedo={() => setAt(null)} lit={lit} pressed={pressed} />
    </div>
  );
}
