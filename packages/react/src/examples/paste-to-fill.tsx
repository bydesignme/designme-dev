'use client';
// The animated preview from designme.dev, rebuilt from the React component: a signature lands on the form, the fields take
// their parts one by one, then Undo, and again. It holds while a mouse rests on it, and stops for good once you click, type or
// paste in it.
import { useRef } from 'react';
import { useStory } from './useScript';
import { PasteToFill, type PasteToFillHandle } from '../components/paste-to-fill/PasteToFill';

const SAMPLE = 'Maya Kim | Head of Growth, Plumline\nm: +1 415 555 0142 · maya@plumline.ai\nSent from my phone';

export default function PasteToFillDemo() {
  const ref = useRef<HTMLDivElement>(null), form = useRef<PasteToFillHandle>(null);
  useStory(ref, async ({ wait, press }) => {
    for (;;) {
      await wait(1500);
      await form.current?.fill(SAMPLE);
      await wait(3500);
      press('.dm-ptf-undo');
      await wait(1500);
    }
  });
  return (
    <div ref={ref} style={{ width: '100%' }}>
      <PasteToFill ref={form} onSubmit={values => console.log('save', values)} />
    </div>
  );
}
