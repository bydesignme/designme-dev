'use client';
// The preview from designme.dev, rebuilt from the React component: the calendar opens, someone types "next friday", and it
// closes on the day it found; then it opens on Range, picks a start, runs the band along to the end and closes on the range.
import { useRef, useState } from 'react';
import { DatePicker, type DatePickerMode, type DateRange } from '../components/date-picker/DatePicker';
import { addDays, startOfDay } from '../lib/calendar';
import { useStory } from './useScript';

/* ---------- Date picker: a field that opens a calendar for a day or a range, and reads plain English ---------- */
// today is the real today, so the calendar opens on this month and "next friday" is the coming Friday
export default function DatePickerDemo() {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [mode, setMode] = useState<DatePickerMode>('single');
  const [range, setRange] = useState<DateRange>({ from: null, to: null });
  const [preview, setPreview] = useState<Date | null>(null);
  // the preview opens it and types a date on its own; clicking, focusing or typing in it takes over, and what it had typed goes
  const ref = useRef<HTMLDivElement>(null);
  useStory(ref, async ({ wait, taken }) => {
    await wait(800); setOpen(true);
    await wait(500);
    const s = 'next friday';
    let typing = true;
    taken(() => { if (typing) setQuery(''); setPreview(null); });
    for (let k = 1; k <= s.length; k++) { setQuery(s.slice(0, k)); await wait(70); }
    typing = false;
    await wait(1600); setOpen(false);
    // a range: the start a day after today, the band running along to the end eleven days on
    await wait(1200); setQuery(''); setOpen(true); await wait(500);
    setMode('range'); await wait(700);
    const today = startOfDay(new Date());
    setRange({ from: addDays(today, 1), to: null }); await wait(500);
    for (let k = 1; k <= 11; k++) { setPreview(addDays(today, 1 + k)); await wait(k < 11 ? 110 : 500); }
    setPreview(null); setRange({ from: addDays(today, 1), to: addDays(today, 12) }); await wait(700); setOpen(false);
  });
  return (
    <div ref={ref} style={{ width: '100%' }}>
      <DatePicker placeholder="Pick a launch date" rangePlaceholder="Pick a launch window" open={open} onOpenChange={setOpen} query={query} onQueryChange={setQuery}
        mode={mode} onModeChange={setMode} range={range} onRangeChange={setRange} preview={preview} />
    </div>
  );
}
