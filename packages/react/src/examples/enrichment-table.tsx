'use client';
// The animated preview from designme.dev, rebuilt from the React component: an example of driving it from your own state.
import { useCallback, useRef } from 'react';
import { useStory, useWait } from './useScript';
import { EnrichmentTable, type EnrichmentTableColumn, type EnrichmentTableResult, type EnrichmentTableRow } from '../components/enrichment-table/EnrichmentTable';

/* ---------- Enrichment table: six seed-stage companies; the agent fills four columns, three cells at a time, can't find one
   contact until a retry and one company's round at all; a value's source opens, and Hiring is added as a fifth column ---------- */
const COLUMNS: EnrichmentTableColumn[] = [
  { key: 'web', label: 'Website', kind: 'muted', width: 136 },
  { key: 'ind', label: 'Industry', agent: true, kind: 'tag', working: 'Reading the site…', width: 152, tones: { 'Dev tools': 'blue', 'AI infra': 'purple', 'Logistics': 'teal', 'Fintech': 'green', 'Climate': 'orange' } },
  { key: 'size', label: 'Team size', agent: true, kind: 'number', working: 'Counting…', width: 112 },
  { key: 'round', label: 'Last round', agent: true, working: 'Searching…', width: 216 },
  { key: 'who', label: 'Who to email', agent: true, kind: 'person', working: 'Reading LinkedIn…', width: 184 },
  { key: 'fit', label: 'Fit', kind: 'fit', width: 96, tones: { Strong: 'ok', Maybe: 'warn', Weak: 'neutral' } }
];
const SUGGESTED: EnrichmentTableColumn[] = [
  { key: 'hire', label: 'Hiring', agent: true, working: 'Reading careers…', width: 176 },
  { key: 'stack', label: 'Tech stack', agent: true, working: 'Reading job posts…', width: 176 },
  { key: 'city', label: 'HQ city', agent: true, working: 'Searching…', width: 128 }
];
type Found = { ind: string; size: string; round: string | null; who: [string, string, string]; hire: string; stack: string; city: string; what: string };
const ROWS: (EnrichmentTableRow & { web: string; found: Found })[] = [
  { id: 'kitebase', name: 'Kitebase', color: 'var(--dm-av-b)', web: 'kitebase.io', values: { web: 'kitebase.io', fit: 'Strong' }, found: { ind: 'Dev tools', size: '14', round: 'Seed · $4M · Aug 2026', who: ['Sam Lee', 'CEO', 'var(--dm-av-b)'], hire: '3 open roles', stack: 'TypeScript, Go', city: 'Berlin', what: 'a toolkit for internal developer platforms' } },
  { id: 'plumline', name: 'Plumline', color: 'var(--dm-av-l)', web: 'plumline.ai', values: { web: 'plumline.ai', fit: 'Strong' }, found: { ind: 'AI infra', size: '22', round: 'Seed · $6.5M · Jun 2026', who: ['Ana Ruiz', 'CTO', 'var(--dm-av-l)'], hire: '5 open roles', stack: 'Rust, Python', city: 'London', what: 'GPU scheduling for AI teams' } },
  { id: 'fernway', name: 'Fernway', color: 'var(--dm-av-t)', web: 'fernway.co', values: { web: 'fernway.co', fit: 'Weak' }, found: { ind: 'Logistics', size: '38', round: 'Series A · $12M · Mar 2026', who: ['Dev Kapoor', 'COO', 'var(--dm-av-t)'], hire: 'None open', stack: 'Java, Kotlin', city: 'Rotterdam', what: 'freight routing for regional carriers' } },
  { id: 'halden', name: 'Halden', color: 'var(--dm-av-r)', web: 'halden.dev', values: { web: 'halden.dev', fit: 'Maybe' }, found: { ind: 'Dev tools', size: '9', round: 'Pre-seed · $1.8M · Oct 2026', who: ['Jon Ortiz', 'CEO', 'var(--dm-av-r)'], hire: '1 open role', stack: 'Go, React', city: 'Austin', what: 'a hosted test runner for monorepos' } },
  { id: 'orbitly', name: 'Orbitly', color: 'var(--dm-av-m)', web: 'orbitly.app', values: { web: 'orbitly.app', fit: 'Maybe' }, found: { ind: 'Fintech', size: '17', round: 'Seed · $3M · Jan 2026', who: ['Lena Park', 'Founder', 'var(--dm-av-m)'], hire: '2 open roles', stack: 'Ruby, React', city: 'Toronto', what: 'spend management for small agencies' } },
  { id: 'nordvale', name: 'Nordvale', color: 'var(--dm-av-p)', web: 'nordvale.com', values: { web: 'nordvale.com', fit: 'Maybe' }, found: { ind: 'Climate', size: '11', round: null, who: ['Maya Kim', 'CEO', 'var(--dm-av-p)'], hire: '4 open roles', stack: 'Python, Vue', city: 'Oslo', what: 'carbon accounting for manufacturers' } }
];
const MONTHS: Record<string, string> = { Jan: 'January', Mar: 'March', Jun: 'June', Aug: 'August', Oct: 'October' };
const DAYS = ['Dec 12', 'Dec 9', 'Nov 28', 'Dec 2', 'Nov 30', 'Dec 11', 'Dec 6'];

/* the sentence and the two pages behind a value, as a real agent would hand them back */
function sourceOf(row: (typeof ROWS)[number], key: string, v: string | [string, string, string]): Pick<EnrichmentTableResult, 'quote' | 'sources'> {
  const ri = ROWS.indexOf(row), d = (i: number) => DAYS[(ri + i + key.length) % DAYS.length], site = row.web;
  const t = typeof v === 'string' ? v : '';
  const [stage, amount, when] = t.split(' · ');
  const S: Record<string, [string, string[]]> = {
    ind: [`“${row.name} builds ${row.found.what}.”`, [site, 'crunchbase.com']],
    size: [`“${t} people work at ${row.name}.”`, ['linkedin.com', site + '/about']],
    round: [`“${row.name} raised ${amount} in its ${/^(Seed|Pre-seed)$/.test(stage) ? stage.toLowerCase() : stage} round in ${when?.replace(/^[A-Z][a-z]{2}/, m => MONTHS[m] ?? m)}.”`, [site + '/blog', 'crunchbase.com']],
    who: [typeof v === 'string' ? '' : `“${v[0]}, ${v[1] === 'Founder' ? 'the founder' : 'co-founder and ' + v[1]}, leads the company’s sales.”`, [site + '/team', 'linkedin.com']],
    hire: [t === 'None open' ? '“There are no open roles right now.”' : `“We’re hiring: ${t}.”`, [site + '/careers', 'linkedin.com']],
    stack: [`“You’ll work with ${t.replace(', ', ' and ')}.”`, [site + '/careers', 'github.com']],
    city: [`“Our team is based in ${t}.”`, [site + '/about', 'linkedin.com']]
  };
  return { quote: S[key][0], sources: S[key][1].map((domain, i) => ({ domain, date: d(i) })) };
}

export default function EnrichmentTableDemo() {
  const ref = useRef<HTMLDivElement>(null);
  const wait = useWait();
  const tries = useRef(new Map<string, number>());

  // the demo's agent: a second or two a cell; Orbitly's contact only turns up on a second look, and Nordvale has no public round
  const enrich = useCallback(async (row: EnrichmentTableRow, col: EnrichmentTableColumn): Promise<EnrichmentTableResult | null> => {
    const r = ROWS.find(x => x.id === row.id)!, k = row.id + '|' + col.key, n = (tries.current.get(k) ?? 0) + 1;
    tries.current.set(k, n);
    const ci = [...COLUMNS, ...SUGGESTED].findIndex(c => c.key === col.key);
    await wait(900 + ((ROWS.indexOf(r) * 7 + ci * 13 + (n - 1) * 5) % 10) * 100);
    const v = r.found[col.key as keyof Found] as string | null | [string, string, string];
    if (v == null || (row.id === 'orbitly' && col.key === 'who' && n === 1)) return null;
    const value = typeof v === 'string' ? v : { name: v[0], role: v[1], color: v[2] };
    return { value, ...sourceOf(r, col.key, v) };
  }, [wait]);

  // the preview's story: retry the contact it couldn't find, open a value's source, add Hiring. The agent at work keeps going
  // under the pointer, as designme.dev's does
  useStory(ref, async ({ wait, press }) => {
    const until = async (sel: string) => { while (!ref.current?.querySelector(sel)) await wait(100); };
    // on a narrow card what the story presses can sit past the scroller's edge or under the pinned Company column: it slides
    // into view first (its start just right of Company when it is too wide to show whole)
    const into = async (sel: string) => {
      const sc = ref.current?.querySelector<HTMLElement>('.dm-ent-sc'), el = ref.current?.querySelector(sel);
      const pin = ref.current?.querySelector('th.dm-co')?.getBoundingClientRect().width ?? 0;
      if (!sc || !el) return;
      const a = sc.getBoundingClientRect(), b = el.getBoundingClientRect(), lo = a.left + pin + 16, hi = a.right - 16;
      const d = b.width > hi - lo || b.left < lo ? b.left - lo : b.right > hi ? b.right - hi : 0;
      if (Math.abs(d) < 1) return;
      sc.scrollTo({ left: sc.scrollLeft + d, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
      await wait(500);
    };
    await until('button[data-cell="orbitly|who"][data-s="nf"]'); await into('button[aria-label="Retry Who to email for Orbitly"]'); await wait(1000);
    press('button[aria-label="Retry Who to email for Orbitly"]');
    await until('.dm-ent-f[data-m="done"]'); await wait(1000);
    await into('button[data-cell="plumline|round"]'); press('button[data-cell="plumline|round"]'); await wait(2500);
    press('button[data-cell="plumline|round"]'); await wait(750);
    // (a click as a pointer makes it, so the menu opens without moving the focus into it, as it does for a mouse)
    ref.current?.querySelector('.dm-ent-add')?.dispatchEvent(new MouseEvent('click', { bubbles: true, detail: 1 })); await wait(1000);
    press('.dm-ent-menu .dm-mi:first-of-type');
  }, { hold: false });

  return (
    <div ref={ref} style={{ width: '100%' }}>
      <EnrichmentTable title="Seed-stage leads" rows={ROWS} defaultColumns={COLUMNS} suggestions={SUGGESTED} enrich={enrich} />
    </div>
  );
}
