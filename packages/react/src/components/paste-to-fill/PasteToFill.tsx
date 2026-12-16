'use client';
import { useEffect, useImperativeHandle, useLayoutEffect, useRef, useState, type ClipboardEvent, type FormEvent, type ReactNode, type Ref } from 'react';
import { cx } from '../../lib/cx';
import { Icon } from '../../lib/icons';
import { mxIn, mxOut, mxT, Swap, useGrow } from '../../lib/motion';
import '../../designme.css';
import './paste-to-fill.css';

/** A field of the form. Its `name` is the key `parse` fills: the built-in parser knows name, company, role, phone, email and url */
export interface PasteToFillField {
  name: string;
  /** Like "Company" */
  label: string;
  /** The input's type. Defaults to text */
  type?: 'text' | 'email' | 'tel' | 'url';
  /** Spans both columns. The last field does when the count is odd */
  wide?: boolean;
}

/** Where a value sits in the pasted text: its field and its start and end, as string offsets */
export interface PasteToFillSpan { field: string; start: number; end: number }

/** What a parser makes of a paste: the values it found, by field name, and where each one came from */
export interface PasteToFillParsed {
  values: Partial<Record<string, string>>;
  spans: PasteToFillSpan[];
}

/** What a ref on PasteToFill can do */
export interface PasteToFillHandle {
  /** Fills the form from `text` as a paste would. Resolves with how many fields it filled, once the last one has */
  fill: (text: string) => Promise<number>;
  /** Puts back what the fields the paste filled held before it, and takes the Pasted panel away. A field edited since keeps its words */
  undo: () => void;
}

export interface PasteToFillProps {
  /** Defaults to Name, Company, Role, Phone and Email */
  fields?: PasteToFillField[];
  /** Defaults to "New contact" */
  title?: ReactNode;
  /** Reads a paste. Defaults to `parsePaste`; pass your own (an API call made synchronous by your cache, a stricter regex) to
      change what is found. Only fields it returns a value for are filled */
  parse?: (text: string) => PasteToFillParsed;
  /** Called once a paste has filled the fields, with every field's value */
  onFill?: (values: Record<string, string>) => void;
  /** Called with every field's value when Save contact is pressed. Return a promise and the button waits for it */
  onSubmit?: (values: Record<string, string>) => void | Promise<void>;
  defaultValues?: Record<string, string>;
  /** Defaults to "Save contact" */
  submitLabel?: string;
  /** Shown on the button for a moment after onSubmit. Defaults to "Saved" */
  savedLabel?: string;
  /** The words before the key caps. Defaults to "Paste to fill" */
  hint?: string;
  /** Over the pasted text. Defaults to "Pasted" */
  pastedLabel?: string;
  /** The head's line after a paste, also read out. Defaults to "5 fields filled from your paste" */
  filledMessage?: (count: number) => string;
  /** When a paste has nothing for these fields. Defaults to "Nothing in that paste fits these fields" */
  emptyMessage?: string;
  className?: string;
  ref?: Ref<PasteToFillHandle>;
}

export const PASTE_TO_FILL_FIELDS: PasteToFillField[] = [
  { name: 'name', label: 'Name' }, { name: 'company', label: 'Company' }, { name: 'role', label: 'Role' },
  { name: 'phone', label: 'Phone', type: 'tel' }, { name: 'email', label: 'Email', type: 'email' }
];

/** Reads a pasted signature or message and says which words are which field. The email and the phone are found by pattern
    (a phone has 7 to 15 digits), a web address by its scheme, www. or a common ending; what is left is cut into parts at line
    ends and separators (| · • , ; and a spaced dash) and read as a name (two to four capitalised words), a role (words like Head,
    Founder, Director or Engineer, with "at Company" after it taken as the company), and a company (a part beside the role or
    the name, or on the line under them, or one ending in Inc, Ltd, Labs and the like). Greetings, sign-offs ("Thanks", "Sent
    from my phone") and labels such as "m:" are left out. It never guesses: what it can't find stays out */
export function parsePaste(text: string): PasteToFillParsed {
  const values: Partial<Record<string, string>> = {}, spans: PasteToFillSpan[] = [], taken: [number, number][] = [];
  const free = (a: number, b: number) => !taken.some(([x, y]) => a < y && b > x);
  const put = (field: string, a: number, b: number) => {
    if (values[field] != null) return false;
    const raw = text.slice(a, b); let v = raw.trim().replace(/[,;:]+$/, ''); if (/\.$/.test(v) && !/\b(?:inc|ltd|co|corp|jr|sr)\.$/i.test(v)) v = v.slice(0, -1); if (!v) return false;
    a += raw.indexOf(v); b = a + v.length; values[field] = v; spans.push({ field, start:a, end:b }); taken.push([a, b]); return true;
  };
  let m: RegExpExecArray | null;
  m = /[A-Z0-9._%+-]+@[A-Z0-9-]+(?:\.[A-Z0-9-]+)*\.[A-Z]{2,}/i.exec(text); if (m) put('email', m.index, m.index + m[0].length);
  const PH = /(?:\+[ \t]?)?\(?\d[\d \t(). -]{5,}\d/g;
  while ((m = PH.exec(text))){ const a = m.index, b = a + m[0].length, d = m[0].replace(/\D/g, '');
    if (d.length >= 7 && d.length <= 15 && !/^\d{4}-\d\d-\d\d$/.test(m[0]) && free(a, b)){ put('phone', a, b); break; } }
  const WEB = /\b(?:https?:\/\/|www\.)[^\s<>|·•,;]+|\b[a-z0-9][a-z0-9-]*(?:\.[a-z0-9-]+)*\.(?:com|io|ai|co|dev|app|org|net|so|xyz|tech|design|studio)\b(?:\/[^\s<>|·•,;]*)?/gi;
  while ((m = WEB.exec(text))){ const a = m.index, b = a + m[0].replace(/[.)]+$/, '').length; if (free(a, b) && text[a - 1] !== '@'){ put('url', a, b); break; } }
  const ROLE = /\b(head|chief|ceo|cto|cfo|coo|cmo|cpo|founder|co-?founder|director|manager|lead|engineer|designer|developer|vp|president|partner|officer|analyst|consultant|owner|principal|associate|specialist|coordinator|recruiter|editor|writer|architect|scientist|researcher|advisor|adviser|producer|strategist|marketer|counsel|attorney|accountant|intern)\b/i;
  const ORG = /\b(inc|ltd|llc|llp|gmbh|labs?|co|corp|corporation|company|studio|studios|group|agency|ag|sa|bv|plc|pty)\.?$/i;
  const SKIP = /^(sent from|get outlook|thanks|thank you|many thanks|cheers|best|all the best|regards|kind regards|warm regards|best regards|sincerely|hi|hello|hey|dear|on .+ wrote)\b/i;
  const LABEL = /^(?:m|t|p|e|w|tel|mob|mobile|phone|cell|email|e-mail|web|site|office|direct)\s*[:.]\s*/i;
  const NAME = /^[A-ZÀ-Þ][\p{L}'’.-]*(?:\s+(?:(?:de|da|di|du|van|von|der|den|le|la|del|bin|al)\s+)?[A-ZÀ-Þ][\p{L}'’.-]*){1,3}$/u;
  // the parts: each line cut at separators and at what was already found, with its place in the text
  type Part = { a: number; b: number; s: string; li: number };
  const parts: Part[] = []; let at = 0;
  text.split('\n').forEach((line, li) => {
    const re = /[^|·•,;!?\n]+/g; let p: RegExpExecArray | null;
    while ((p = re.exec(line))){
      // a spaced dash and a sentence's full stop also cut a line, as does anything already found
      const a0 = at + p.index;
      (p[0].split(/(\s[-–—]\s|\.\s)/)).reduce((o: number, s: string, k: number) => { if (k % 2 === 0) cut(a0 + o, a0 + o + s.length, li); return o + s.length; }, 0);
    }
    at += line.length + 1;
  });
  function cut(a: number, b: number, li: number) {
    let s = a;
    for (let i = a; i <= b; i++){ if (i === b || !free(i, i + 1)){ add(s, i, li); s = i + 1; } }
  }
  function add(a: number, b: number, li: number) {
    let s = text.slice(a, b); const lead = s.length - s.trimStart().length; s = s.trim(); a += lead; b = a + s.length;
    const l = LABEL.exec(s); if (l){ a += l[0].length; s = s.slice(l[0].length); }
    if (!/\p{L}/u.test(s) || SKIP.test(s)) return;
    parts.push({ a, b, s, li });
  }
  const used = new Set<Part>(), mark = (p: Part, field: string, a = p.a, b = p.b) => { if (put(field, a, b)) used.add(p); };
  // "I'm Lena Park", "this is…", "from Orbitly", "I'm the founder" in a message
  for (const p of parts) {
    const n = /\b(?:[Ii]['’]m|[Ii] am|[Ii]t['’]s|[Ii]t is|[Tt]his is|[Mm]y name is|[Nn]ame['’]s)\s+([A-Z][\p{L}'’-]+(?:\s+[A-Z][\p{L}'’-]+){1,2})/u.exec(p.s);
    if (n && NAME.test(n[1])) mark(p, 'name', p.a + n.index + n[0].length - n[1].length, p.a + n.index + n[0].length);
    const f = /\bfrom\s+([A-Z][\p{L}\d&'’.-]*(?:\s+[A-Z][\p{L}\d&'’.-]*){0,3})/u.exec(p.s);
    if (f) mark(p, 'company', p.a + f.index + f[0].length - f[1].length, p.a + f.index + f[0].length);
    const r = /\b(?:i['’]m|i am)\s+(?:the|a|an)\s+([\p{L} -]{2,40})/iu.exec(p.s);
    if (r && ROLE.test(r[1]) && r[1].trim().split(/\s+/).length <= 5) mark(p, 'role', p.a + r.index + r[0].length - r[1].length, p.a + r.index + r[0].length);
  }
  // a part of its own: a role (with "at Company" after it), a name
  for (const p of parts){
    if (used.has(p)) continue;
    const w = p.s.split(/\s+/).length;
    if (ROLE.test(p.s) && w <= 8 && !/\d/.test(p.s)){
      const x = /^(.+?)\s+(?:at|@)\s+(.+)$/.exec(p.s);
      if (x && ROLE.test(x[1])){ mark(p, 'role', p.a, p.a + x[1].length); mark(p, 'company', p.b - x[2].length, p.b); }
      else mark(p, 'role');
    }
    else if (values.name == null && NAME.test(p.s) && !ORG.test(p.s)) mark(p, 'name');
  }
  // the company: one that says so (Inc, Labs…), or else the first part left beside the role or the name, or on the line under them
  const near = new Set(spans.filter(s => s.field === 'role' || s.field === 'name').map(s => parts.find(p => s.start >= p.a && s.end <= p.b)?.li));
  const left = parts.filter(p => !used.has(p) && p.s.split(/\s+/).length <= 5 && /^[\p{Lu}\d]/u.test(p.s));
  const co = left.find(p => ORG.test(p.s)) || left.find(p => near.has(p.li)) || left.find(p => near.has(p.li - 1));
  if (co) mark(co, 'company');
  return { values, spans:spans.sort((x, y) => x.start - y.start) };
}

const norm = (t: string) => t.replace(/\r\n?/g, '\n').replace(/[ \t]+$/gm, '').replace(/^\n+|\n+$/g, '').replace(/\n{3,}/g, '\n\n');
const MAC = () => typeof navigator !== 'undefined' && /Mac|iP(hone|ad|od)/.test(navigator.platform || navigator.userAgent);
const still = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;

/** The pasted text, each part the form used wrapped for its highlight; a line it used nothing from is muted */
function Pasted({ text, spans, lit }: { text: string; spans: PasteToFillSpan[]; lit: Set<string> }) {
  let at = 0;
  const lines = text.split('\n').map((line, i) => {
    const a = at, b = at + line.length; at = b + 1;
    const mine = spans.filter(s => s.start >= a && s.end <= b);
    if (!mine.length) return <span key={i} className={cx('dm-ln', line && 'dm-x')}>{line}</span>;
    const out: ReactNode[] = []; let k = a;
    mine.forEach((s, j) => { out.push(text.slice(k, s.start), <span key={j} className={cx('dm-u', lit.has(s.field) && 'dm-on')}>{text.slice(s.start, s.end)}</span>); k = s.end; });
    out.push(text.slice(k, b));
    return <span key={i} className="dm-ln">{out}</span>;
  });
  return <>{lines}</>;
}

/** A form that fills itself from a paste: an email signature or a message pasted anywhere on it goes into a quiet Pasted panel,
    each field takes its part one after another, and the words it used light up. A field the person typed in keeps what they
    typed; Undo puts the fields back. The card grows and shrinks with what it holds */
export function PasteToFill({
  fields = PASTE_TO_FILL_FIELDS, title = 'New contact', parse = parsePaste, onFill, onSubmit, defaultValues = {}, submitLabel = 'Save contact',
  savedLabel = 'Saved', hint = 'Paste to fill', pastedLabel = 'Pasted', filledMessage = n => `${n} field${n === 1 ? '' : 's'} filled from your paste`,
  emptyMessage = 'Nothing in that paste fits these fields', className, ref
}: PasteToFillProps) {
  const [values, setValues] = useState<Record<string, string>>(() => Object.fromEntries(fields.map(f => [f.name, defaultValues[f.name] ?? ''])));
  const [owned, setOwned] = useState<Set<string>>(new Set());
  const [lit, setLit] = useState<Set<string>>(new Set());
  const [pasted, setPasted] = useState<{ text: string; spans: PasteToFillSpan[] } | null>(null);
  const [message, setMessage] = useState('');
  const [saved, setSaved] = useState(false);
  const [filled, setFilled] = useState(false);
  const [mod, setMod] = useState('Ctrl');
  const [outer, inner] = useGrow<HTMLFormElement>();
  const vals = useRef(values), own = useRef(owned), before = useRef<Record<string, string> | null>(null), run = useRef(0);
  vals.current = values; own.current = owned;
  const inputs = useRef(new Map<string, HTMLInputElement>());
  const panel = useRef<HTMLDivElement>(null), undoRef = useRef<HTMLButtonElement>(null), hintRef = useRef<HTMLSpanElement>(null);
  const timers = useRef(new Set<ReturnType<typeof setTimeout>>());
  useEffect(() => { setMod(MAC() ? '⌘' : 'Ctrl'); const all = timers.current; return () => all.forEach(clearTimeout); }, []);
  const wait = (ms: number) => new Promise<void>(res => { const t = setTimeout(() => { timers.current.delete(t); res(); }, ms); timers.current.add(t); });

  // the panel and Undo arrive the way content does (mxIn); the hint comes back the same way
  const shown = !!pasted, was = useRef(shown), wasFilled = useRef(filled);
  useLayoutEffect(() => {
    if (was.current === shown) return; was.current = shown;
    if (shown) mxIn([panel.current]);
  }, [shown]);
  useLayoutEffect(() => {
    if (wasFilled.current === filled) return; wasFilled.current = filled;
    mxIn([filled ? undoRef.current : hintRef.current]);
  }, [filled]);

  // the value goes in and its words ease in from a few px to the right (with reduced motion they only fade)
  const ease = (name: string) => requestAnimationFrame(() => {
    const el = inputs.current.get(name); if (!el?.animate) return;
    const col = getComputedStyle(el).color, r = still();
    el.animate(r ? [{ color: 'transparent' }, { color: col }] : [{ color: 'transparent', textIndent: '6px' }, { color: col, textIndent: '0px' }], { duration: r ? 140 : mxT(el, 't-in', 360), easing: r ? 'linear' : mxT(el, 'ease-spring', 'ease') });
  });

  const fill = async (raw: string) => {
    const t = norm(raw || ''); if (!t) return 0;
    const { values: found, spans } = parse(t);
    const go = fields.filter(f => found[f.name] && (!vals.current[f.name] || own.current.has(f.name)));
    if (!go.length) { setMessage(emptyMessage); return 0; }
    const me = ++run.current;
    before.current = before.current ?? { ...vals.current };
    setPasted({ text: t, spans: spans.filter(s => go.some(f => f.name === s.field)) }); setLit(new Set());
    setMessage(filledMessage(go.length)); setFilled(true);
    let next = { ...vals.current };
    for (const f of go) {
      await wait(still() ? 40 : 80); if (me !== run.current) return go.length;
      next = { ...next, [f.name]: found[f.name]! }; vals.current = next;
      setValues(next); setOwned(o => new Set(o).add(f.name)); setLit(l => new Set(l).add(f.name)); ease(f.name);
    }
    onFill?.(next);
    return go.length;
  };

  const undo = () => {
    const b = before.current; if (!b) return;
    run.current++; before.current = null;
    const had = typeof document !== 'undefined' && document.activeElement === undoRef.current;
    // (a field the person has edited since keeps their words)
    const next = Object.fromEntries(fields.map(f => [f.name, own.current.has(f.name) ? b[f.name] ?? '' : vals.current[f.name] ?? '']));
    vals.current = next; setValues(next); setOwned(new Set()); setMessage(''); setFilled(false);
    const me = run.current;
    mxOut([panel.current]).then(() => { if (run.current === me) { setPasted(null); setLit(new Set()); } });
    if (had) inputs.current.get(fields[0]?.name)?.focus({ preventScroll: true });
  };
  useImperativeHandle(ref, () => ({ fill, undo }));

  // a paste anywhere on the card fills it; a short one-line paste into a field that holds less than two of its parts is an
  // ordinary paste into that field
  const onPaste = (e: ClipboardEvent<HTMLFormElement>) => {
    const t = e.clipboardData?.getData('text/plain'); if (!t || !t.trim()) return;
    const inField = (e.target as HTMLElement).closest?.('input,textarea');
    if (inField && !/\n/.test(t.trim()) && t.trim().length <= 60 && Object.keys(parse(norm(t)).values).length < 2) return;
    e.preventDefault(); void fill(t);
  };

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    await onSubmit?.(vals.current);
    setSaved(true); await wait(1600); setSaved(false);
  };

  // the last field spans both columns when the count is odd
  const odd = fields.length % 2 === 1;
  return (
    <form ref={outer} data-dm="" className={cx('dm-ptf dm-panel dm-mx-grow dm-growing', className)} tabIndex={-1} aria-label={typeof title === 'string' ? title : undefined} noValidate onPaste={onPaste} onSubmit={submit}>
      <div ref={inner} className="dm-grow">
        <div className="dm-ptf-h">
          <span className="dm-ptf-hi" aria-hidden="true"><Icon name="user" size="xs" /></span>
          <div className="dm-ptf-ht">
            <div className="dm-ptf-tl"><b>{title}</b><span ref={hintRef} className="dm-ptf-hint dm-muted" hidden={filled}><span>{hint}</span><span className="dm-kbd">{mod}</span><span className="dm-kbd">V</span></span></div>
            <span className={cx('dm-ptf-sw', message && 'dm-on')}><span><Swap className="dm-ptf-sub dm-muted dm-mx-w">{message}</Swap></span></span>
          </div>
          <button ref={undoRef} type="button" className="dm-pill dm-ghost dm-sm dm-ptf-undo dm-mx-press" hidden={!filled} onClick={undo}>Undo</button>
        </div>
        <div ref={panel} className="dm-ptf-pz" hidden={!pasted}>
          <span className="dm-ptf-pl">{pastedLabel}</span>
          <p className="dm-ptf-pt">{pasted && <Pasted text={pasted.text} spans={pasted.spans} lit={lit} />}</p>
        </div>
        <div className="dm-ptf-fs">
          {fields.map((f, i) => (
            <label key={f.name} className={cx('dm-ptf-f', (f.wide || (odd && i === fields.length - 1)) && 'dm-w2', owned.has(f.name) && 'dm-ai')}>
              <span>{f.label}</span>
              <input ref={el => { if (el) inputs.current.set(f.name, el); else inputs.current.delete(f.name); }} name={f.name} type={f.type ?? 'text'} autoComplete="off" value={values[f.name] ?? ''}
                onChange={e => { const v = e.target.value; setValues(x => ({ ...x, [f.name]: v })); vals.current = { ...vals.current, [f.name]: v }; setOwned(o => { const n = new Set(o); n.delete(f.name); return n; }); if (!before.current) setMessage(''); }} />
            </label>
          ))}
        </div>
        <div className="dm-ptf-ft">
          <button type="submit" className="dm-pill dm-primary dm-sm dm-ptf-go dm-mx-w">{saved ? <><Icon name="check" size="xs" />{savedLabel}</> : submitLabel}</button>
        </div>
        <span className="dm-ptf-sr" aria-live="polite">{message}</span>
      </div>
    </form>
  );
}
