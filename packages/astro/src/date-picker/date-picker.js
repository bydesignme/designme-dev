// Generated from designme.dev by scripts/sync.mjs. Edit the site, then sync.
import { $, $$, DM, I, REDUCE, centre, closePops, hoverGlide, openPop, seg, swap } from '../core/core.js';
DM.def('date-picker', (r, c) => {
  r.innerHTML = r.innerHTML.replace('{cal}', I('cal','xs')).replace('{chev}', I('chev-d','xs')).replace('{l}', I('chev-l','xs')).replace('{r}', I('chev-r','xs')).replace('{x}', I('x','xs'));
  // today is the real today: the calendar opens on its month and the quick picks and typed dates count from it
  const now = new Date(), TODAY = new Date(now.getFullYear(), now.getMonth(), now.getDate()); let view = new Date(TODAY.getFullYear(), TODAY.getMonth(), 1), sel = null;
  // a single day, or a range (owner, 27 Dec): its first and last day, and while only the first is picked, the day the pointer or
  // the arrows are on, which the band reaches to before the second click
  let mode = 'one', rs = null, re = null, hov = null;
  const g = $('.dpk-g', r), m = $('.dpk-m', r), val = $('.dpk-val', r), f = $('.dpk-f', r), qk = $('.dpk-qk', r), clr = $('.dpk-x', r); let cursor = null;
  // Studio's one hover: a neutral circle that glides from day to day (hoverGlide)
  c.offs.push(hoverGlide($('.dpk-vp', r), '.dpk-d', { keep:'.s,.rs,.re,.in,.pv' }));
  const same = (a, b) => a && b && a.toDateString() === b.toDateString();
  const fmt = d => d.toLocaleDateString('en-US', { weekday:'short', month:'short', day:'numeric', year:'numeric' });
  const short = d => d.toLocaleDateString('en-US', { month:'short', day:'numeric' });
  const at = n => new Date(TODAY.getFullYear(), TODAY.getMonth(), TODAY.getDate() + n);
  // the quick picks: days from today for one day; for a range, the next 7 or 30 days from today, or this month
  const QK = {
    one:[['Today', () => at(0)], ['Tomorrow', () => at(1)], ['In a week', () => at(7)]],
    range:[['Next 7 days', () => [at(0), at(6)]], ['Next 30 days', () => [at(0), at(29)]], ['This month', () => [new Date(TODAY.getFullYear(), TODAY.getMonth(), 1), new Date(TODAY.getFullYear(), TODAY.getMonth() + 1, 0)]]]
  };
  // the field: the picked day, or the range as "Dec 21 – Jan 3", and "Dec 21 – End date" while its end is still open. A whole
  // range can be cleared with the × beside the chevron
  function field(){
    let t, ph = false;
    if (mode === 'one'){ if (sel) t = fmt(sel); else { t = 'Pick a launch date'; ph = true; } }
    else if (rs && re) t = `${short(rs)} – ${short(re)}`;
    else if (rs) t = `${short(rs)} – <span class="dpk-end">End date</span>`;
    else { t = 'Pick a launch window'; ph = true; }
    val.classList.toggle('ph', ph); swap(val, t, true);
    const x = mode === 'range' && !!(rs && re); clr.hidden = !x; f.classList.toggle('has-x', x);
  }
  // what each day shows: the picked day, or the range's ends filled, the days between on the band, and while the end is open the
  // band runs to the day under the pointer, which is ringed. The band joins across a week and rounds off at its ends
  function marks(){
    const end = re || (rs && hov && hov > rs ? hov : null), a = rs && rs.getTime(), b = end ? end.getTime() : a;
    $$('.dpk-d', g).forEach((el, i) => {
      const d = new Date(+el.dataset.t), t = d.getTime(), one = mode === 'one' && !!same(d, sel), on = mode === 'range' && rs && t >= a && t <= b;
      el.classList.toggle('s', one);
      el.classList.toggle('rs', !!on && t === a); el.classList.toggle('re', !!on && !!re && t === b); el.classList.toggle('pv', !!on && !re && !!end && t === b);
      el.classList.toggle('in', !!on && t > a && t < b);
      el.classList.toggle('ja', !!on && t < b && i % 7 !== 6); el.classList.toggle('jb', !!on && t > a && i % 7 !== 0);
      el.setAttribute('aria-pressed', one || (!!on && (t === a || (!!re && t === b))));
    });
  }
  function paint(dir){
    m.textContent = view.toLocaleDateString('en-US', { month:'long', year:'numeric' });
    const first = new Date(view.getFullYear(), view.getMonth(), 1), start = new Date(first); start.setDate(1 - ((first.getDay() + 6) % 7));
    // one day takes Tab, the one the arrows last reached, or the picked day, today or the 1st; the arrows move from it
    const inView = d => d && d.getMonth() === view.getMonth() && d.getFullYear() === view.getFullYear(), tab = [cursor, mode === 'one' ? sel : rs, TODAY].find(inView) || first;
    let h = ''; for (let i = 0; i < 42; i++){ const d = new Date(start); d.setDate(start.getDate() + i); h += `<button class="dpk-d${d.getMonth() !== view.getMonth() ? ' o' : ''}${same(d, TODAY) ? ' t' : ''}" data-t="${d.getTime()}" tabindex="${same(d, tab) ? 0 : -1}" aria-label="${fmt(d)}" aria-pressed="false"${same(d, TODAY) ? ' aria-current="date"' : ''}>${d.getDate()}</button>`; }
    g.innerHTML = h; marks(); if (dir){ g.classList.remove('in-l','in-r'); void g.offsetWidth; g.classList.add(dir < 0 ? 'in-l' : 'in-r'); }
    $$('.dpk-d', g).forEach(b => b.onclick = () => pick(new Date(+b.dataset.t)));
  }
  // shows a day's month, sliding in from the side it comes from
  const toMonth = d => { if (d.getMonth() !== view.getMonth() || d.getFullYear() !== view.getFullYear()){ const dir = d > view ? 1 : -1; view = new Date(d.getFullYear(), d.getMonth(), 1); paint(dir); return true; } return false; };
  // a range is two clicks: the first sets its start (and starts it again once a range is whole), the second its end; a day before
  // the start moves the start there. The calendar closes on a whole range, as it does on a picked day
  function pick(d, keep){
    if (mode === 'one'){ sel = d; field(); if (!toMonth(d)) marks(); if (!keep) c.later(260, () => closePops()); return; }
    if (!rs || re || d < rs){ rs = d; re = null; } else { re = d; hov = null; }
    field(); if (!toMonth(d)) marks(); if (re && !keep) c.later(260, () => closePops());
  }
  function setRange(a, b, keep){ rs = a; re = b; hov = null; field(); if (!toMonth(a)) marks(); if (!keep) c.later(260, () => closePops()); }
  // while a range's end is open, the band follows the pointer from day to day, and the arrows' day from the keyboard
  const over = e => { const b = e.target.closest && e.target.closest('.dpk-d'); const d = b ? new Date(+b.dataset.t) : null; if (mode !== 'range' || !rs || re || same(d, hov)) return; hov = d; marks(); };
  c.on(g, 'pointerover', over); c.on(g, 'focusin', over);
  c.on(g, 'pointerleave', () => { if (hov){ hov = null; marks(); } });
  $('.dpk-pv', r).onclick = () => { view = new Date(view.getFullYear(), view.getMonth() - 1, 1); paint(-1); };
  $('.dpk-nx', r).onclick = () => { view = new Date(view.getFullYear(), view.getMonth() + 1, 1); paint(1); };
  const chips = () => { qk.innerHTML = QK[mode].map(([t], i) => `<button class="chip sm" data-i="${i}">${t}</button>`).join(''); $$('.chip', qk).forEach(b => b.onclick = () => { const v = QK[mode][+b.dataset.i][1](); if (mode === 'one') pick(v); else setRange(v[0], v[1], true); }); };
  // Single date or Range, on the library's segmented switch; each keeps its own pick, and the quick picks follow it
  seg($('.dpk-md', r), v => { mode = v; hov = null; chips(); field(); marks(); });
  clr.onclick = () => { rs = re = hov = null; field(); marks(); f.focus({ preventScroll:true }); };
  const W = ['sunday','monday','tuesday','wednesday','thursday','friday','saturday'];
  // a typed day: picked on its own, or for a range, the range from today to it ("in 2 weeks" is the next two weeks)
  $('.dpk-nl', r).oninput = e => { const s = e.target.value.toLowerCase().trim(); let d = null;
    const wd = W.findIndex(w => s.includes(w)); const n = s.match(/in (\d+) (day|week|month)s?/);
    if (n){ d = new Date(TODAY); if (n[2] === 'day') d.setDate(d.getDate() + +n[1]); if (n[2] === 'week') d.setDate(d.getDate() + n[1] * 7); if (n[2] === 'month') d.setMonth(d.getMonth() + +n[1]); }
    else if (wd >= 0){ d = new Date(TODAY); let add = (wd - d.getDay() + 7) % 7 || 7; if (s.includes('next') && add < 7) add += 0; d.setDate(d.getDate() + add); }
    else if (s === 'tomorrow'){ d = new Date(TODAY); d.setDate(d.getDate() + 1); }
    if (!d) return; if (mode === 'one') pick(d, true); else setRange(at(0), d, true); };
  $('.dpk-nl', r).onkeydown = e => { if (e.key === 'Enter' && (mode === 'one' ? sel : rs && re)) closePops(); };
  // the keyboard in the calendar: the arrows move a day or a week, across months too; Home and End go to the start and end
  // of the week; Page Up and Page Down move a month, or a year with Shift; Enter or Space picks the day
  const dayBtn = d => $$('.dpk-d', g).find(b => same(new Date(+b.dataset.t), d));
  function goDay(d){
    cursor = d;
    if (d.getMonth() !== view.getMonth() || d.getFullYear() !== view.getFullYear()){ const dir = d > view ? 1 : -1; view = new Date(d.getFullYear(), d.getMonth(), 1); paint(dir); } else paint();
    const b = dayBtn(d); if (b) b.focus({ preventScroll:true });
  }
  c.on(g, 'keydown', e => {
    const b = e.target.closest('.dpk-d'); if (!b) return;
    const d = new Date(+b.dataset.t), wd = (d.getDay() + 6) % 7, at = n => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
    const mon = (y, mo) => new Date(y, mo, Math.min(d.getDate(), new Date(y, mo + 1, 0).getDate()));
    const n = { ArrowLeft:at(-1), ArrowRight:at(1), ArrowUp:at(-7), ArrowDown:at(7), Home:at(-wd), End:at(6 - wd),
      PageUp:e.shiftKey ? mon(d.getFullYear() - 1, d.getMonth()) : mon(d.getFullYear(), d.getMonth() - 1),
      PageDown:e.shiftKey ? mon(d.getFullYear() + 1, d.getMonth()) : mon(d.getFullYear(), d.getMonth() + 1) }[e.key];
    if (!n) return; e.preventDefault(); goDay(n);
  });
  // opened with the keyboard, the calendar takes the focus on the picked day, or today
  c.on(f, 'click', e => { if (e.isTrusted && !e.detail) requestAnimationFrame(() => { if (f.getAttribute('aria-expanded') !== 'true') return; cursor = null; paint(); const b = $('.dpk-d[tabindex="0"]', g); if (b) b.focus({ preventScroll:true }); }); });
  chips(); field(); paint();
  // the field sits centred on its own, and glides up as the calendar opens under it, so the two sit centred together; on
  // closing, it waits for the calendar to fade before it glides back to the middle
  const box = $('.dpk', r), pop = $('.dpk-pop', r), isOpen = () => f.getAttribute('aria-expanded') === 'true';
  const centred = centre(c, box, () => isOpen() ? Math.max(box.offsetHeight, pop.offsetTop + pop.offsetHeight) : box.offsetHeight);
  // (the wait is the glide's own transition delay, so a busy page can't hold the field up there longer than the fade)
  const mo = new MutationObserver(() => { box.style.transitionDelay = isOpen() || REDUCE ? '' : '.18s'; centred(); });
  mo.observe(f, { attributes:true, attributeFilter:['aria-expanded'] }); c.offs.push(() => mo.disconnect());
  // the preview opens it and types a date, and closes it on the day it found; then it opens it again on Range, picks a start,
  // runs the band along the days to the end it picks, and closes on the range, with its × to clear it. Clicking, focusing or
  // typing in it takes over, and what it had typed goes. One popover is open at a time on the page, so the preview waits while
  // another card's demo has its menu open, and never takes it from that card; if another card closes this calendar while it
  // types, the typing waits and goes on once the calendar is open again
  const free = async () => { for (let k = 0; k < 40 && openPop && openPop.pop !== pop; k++) await c.step(250); };
  const shown = async () => { if (isOpen()) return; await free(); f.click(); await c.step(400); };
  const md = $('.dpk-md', r), modeBtn = v => $(`[data-v="${v}"]`, md);
  c.auto(800, () => c.run(async () => {
    const i = $('.dpk-nl', r); let typed = '';
    c.taken(() => { if (typed && i.isConnected && i.value === typed){ i.value = ''; i.oninput({ target:i }); } });
    await shown(); await c.step(100);
    for (const ch of 'next friday'){ await shown(); await c.step(70); typed += ch; i.value = typed; i.oninput({ target:i }); }
    typed = '';
    await shown(); await c.step(1600); if (isOpen()) closePops();
    // a range: the start a day after today, the band walking along to the end eleven days on
    await c.step(1200); await shown(); i.value = ''; await c.step(500);
    modeBtn('range').click(); await c.step(700);
    const a = at(1); pick(a, true); await c.step(500);
    for (let k = 1; k <= 11; k++){ hov = at(1 + k); if (hov.getMonth() !== view.getMonth()){ view = new Date(hov.getFullYear(), hov.getMonth(), 1); paint(1); await c.step(300); } marks(); await c.step(k < 11 ? 110 : 500); }
    pick(at(12), true); await c.step(700); if (isOpen()) closePops();
  }));
});
