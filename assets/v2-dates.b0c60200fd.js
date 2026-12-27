TPLS["meeting-card"] = "<div class=\"mtx panel\">\n  <div class=\"mtx-h\">\n    <b class=\"mtx-t\">Pricing review</b><span class=\"mtx-sub num\">Today, 10:30 to 11:15</span>\n    <span class=\"tag mtx-st\"><span>{clock}In <span class=\"mtx-roll num\"><i>10</i></span> min</span></span>\n  </div>\n  <div class=\"mtx-track\" role=\"img\" aria-label=\"Now 10:20. The meeting runs 10:30 to 11:15\">\n    <span class=\"mtx-blk\"><span class=\"mtx-bp\"></span><span class=\"num\">10:30</span><span class=\"num\">11:15</span></span>\n    <span class=\"mtx-now\"><i></i></span>\n  </div>\n  <div class=\"mtx-f\">\n    <div class=\"mtx-who\"><span class=\"av\" style=\"background:var(--av-l);color:var(--av-l-ink)\" role=\"img\" aria-label=\"Maya Kim\" data-tip=\"Maya Kim\" data-pic=\"MK-g03\">MK</span><span class=\"av\" style=\"background:var(--av-b);color:var(--av-b-ink)\" role=\"img\" aria-label=\"Jon Ortiz\" data-tip=\"Jon Ortiz\" data-pic=\"JO-g01\">JO</span><span class=\"av mtx-wide\" style=\"background:var(--av-k);color:var(--av-k-ink)\" role=\"img\" aria-label=\"Ari Reyes\" data-tip=\"Ari Reyes\" data-pic=\"AR-g02\">AR</span><span class=\"av mtx-wide\" style=\"background:var(--av-r);color:var(--av-r-ink)\" role=\"img\" aria-label=\"Sam Lee\" data-tip=\"Sam Lee\" data-pic=\"SL-g09\">SL</span><span class=\"av mtx-more mtx-wide\" role=\"img\" aria-label=\"Dev Kapoor, Lena Novak\" data-tip=\"Dev Kapoor, Lena Novak\">+2</span><span class=\"av mtx-more mtx-narrow\" role=\"img\" aria-label=\"Ari Reyes, Sam Lee, Dev Kapoor, Lena Novak\" data-tip=\"Ari Reyes, Sam Lee, Dev Kapoor, Lena Novak\">+4</span></div>\n    <span class=\"sp\"></span>\n    <button class=\"ib mtx-cp\" aria-label=\"Copy Google Meet link\" data-tip=\"Copy meet.google.com/nax-wqkf-stu\">{link}</button>\n    <div class=\"mtx-jg\"><button class=\"pill primary mtx-join\"><span class=\"mk\">{meet}</span><span class=\"lb\">Join</span></button><button class=\"pill primary mtx-jm\" aria-label=\"More for this meeting\" data-pop=\".mtx-pop\" data-pop-align=\"end\" aria-haspopup=\"menu\">{chev-d}</button><div class=\"pop mtx-pop\" role=\"menu\"><button class=\"mi\" role=\"menuitem\" data-close data-a=\"Invite sent\">{mail}Send invite</button><button class=\"mi\" role=\"menuitem\" data-close data-a=\"Added to calendar\">{cal}Add to calendar</button><button class=\"mi\" role=\"menuitem\" data-close data-a=\"Invitation copied\">{copy}Copy invitation</button></div></div>\n  </div>\n</div>";
TPLS["event-calendar"] = "<div class=\"ecx panel\">\n  <div class=\"ecx-h\"><b>Oct 19 – 23, 2026</b><span class=\"ecx-sp\"></span><span class=\"ecx-msg muted\"></span><button class=\"pill soft sm ecx-ask mx-w\">{spark}Find 45 min for a design review</button></div>\n  <div class=\"ecx-days\" role=\"group\" aria-label=\"Day\"></div>\n  <div class=\"ecx-sc\"><div class=\"ecx-grid\"><div class=\"ecx-tm\"></div></div></div>\n</div>";
TPLS["segmented-control"] = "<div class=\"sgc panel\">\n  <div class=\"sgc-h\"><div class=\"sgc-mt\"><button class=\"ib sgc-pv\" aria-label=\"Previous month\" data-tip=\"Previous month\">{chev-l}</button><b class=\"sgc-r\" aria-live=\"polite\">October 2026</b><button class=\"ib sgc-nx\" aria-label=\"Next month\" data-tip=\"Next month\">{chev-r}</button></div>\n    <div class=\"sgc-seg\" role=\"tablist\" aria-label=\"View\"><span class=\"sgc-k\" aria-hidden=\"true\"></span><button role=\"tab\" aria-selected=\"false\" tabindex=\"-1\" data-v=\"list\" aria-label=\"List\" data-tip=\"List\">{list}</button><button role=\"tab\" aria-selected=\"true\" data-v=\"cal\" aria-label=\"Calendar\" data-tip=\"Calendar\">{cal}</button></div></div>\n  <div class=\"sgc-p\" role=\"tabpanel\" tabindex=\"0\"><div class=\"sgc-in\"></div></div>\n</div>";
TPLS["date-picker"] = "<div class=\"dpk\">\n  <button class=\"dpk-f\" data-pop=\".dpk-pop\" data-pop-pos=\"down\">{cal}<span class=\"dpk-val\">Pick a launch date</span>{chev}</button>\n  <button class=\"ib dpk-x\" aria-label=\"Clear the dates\" hidden>{x}</button>\n  <div class=\"pop dpk-pop\" role=\"dialog\" aria-label=\"Choose a date\">\n    <div class=\"dpk-hd\">\n      <div class=\"seg2 dpk-md\" role=\"group\" aria-label=\"Pick a day or a range\"><button aria-pressed=\"true\" data-v=\"one\">Single date</button><button aria-pressed=\"false\" data-v=\"range\">Range</button></div>\n      <input class=\"dpk-nl\" placeholder=\"Try “next friday” or “in 2 weeks”\" spellcheck=\"false\">\n      <div class=\"dpk-qk\"></div>\n    </div>\n    <div class=\"dpk-mh\"><button class=\"ib dpk-pv\" aria-label=\"Previous month\">{l}</button><b class=\"dpk-m\"></b><button class=\"ib dpk-nx\" aria-label=\"Next month\">{r}</button></div>\n    <div class=\"dpk-wd muted\"><span>M</span><span>T</span><span>W</span><span>T</span><span>F</span><span>S</span><span>S</span></div>\n    <div class=\"dpk-vp\"><div class=\"dpk-g\"></div></div>\n  </div>\n</div>";

/* ---------- Date picker ---------- */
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
/* ---------- Segmented control ---------- */
DM.def('segmented-control', (r, c) => {
  r.innerHTML = r.innerHTML.replace('{chev-l}', I('chev-l','xs')).replace('{chev-r}', I('chev-r','xs')).replace('{list}', I('list','s')).replace('{cal}', I('cal','s'));
  const uid = Math.random().toString(36).slice(2, 7);
  const seg = $('.sgc-seg', r), knob = $('.sgc-k', r), tabs = $$('[role="tab"]', seg), panel = $('.sgc-p', r), title = $('.sgc-r', r), root = $('.sgc', r) || r;
  root.dataset.v = 'cal';
  // Studio's one hover: a highlight that glides from row to row in the list (a day's hover is its own circle)
  c.offs.push(hoverGlide(panel, '.sgc-lr'));
  let inner = $('.sgc-in', r);
  tabs.forEach(t => { t.id = `sgc-${t.dataset.v}-${uid}`; t.setAttribute('aria-controls', 'sgc-p-' + uid); });
  panel.id = 'sgc-p-' + uid;
  // a pricing launch in October 2026: today is Friday the 23rd, and the launch on the 28th is the one accent mark
  const TODAY = new Date(2026, 9, 23, 12);
  const EV = [['2026-10-06', 'Kickoff', '10:00'], ['2026-10-09', 'Brief review', '14:00'], ['2026-10-14', 'Copy review', '11:00'], ['2026-10-20', 'Design sign-off', '16:00'], ['2026-10-26', 'QA pass', '09:30'], ['2026-10-28', 'Pricing goes live', '10:00', 1]];
  const iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const day = k => { const [y, m, d] = k.split('-').map(Number); return new Date(y, m - 1, d, 12); };
  const fmt = (d, o) => d.toLocaleDateString('en-US', o), short = d => fmt(d, { month:'short', day:'numeric' });
  const ev = k => EV.find(e => e[0] === k);
  let cur = 'cal', month = new Date(2026, 9, 1, 12), sel = day('2026-10-28');
  // a month's picked day when you step to it: the launch, else its first event, else the 1st
  const firstPick = m => { const L = EV.filter(e => e[0].startsWith(iso(m).slice(0, 7))); return day((L.find(e => e[3]) || L[0] || [iso(m)])[0]); };
  const selLine = () => { const e = ev(iso(sel)); return `<span class="num">${short(sel)}</span>` + (e ? `<span class="t">${e[1]} <span>· ${e[2]}</span></span>${e[3] ? '<i class="x"></i>' : ''}` : '<span class="t none">Nothing planned</span>'); };
  const V = {
    cal:() => { const a = month, lead = (a.getDay() + 6) % 7, len = new Date(a.getFullYear(), a.getMonth() + 1, 0).getDate();
      return `<div class="sgc-cal"><div class="sgc-mo">${['M','T','W','T','F','S','S'].map(w => `<span class="w" aria-hidden="true">${w}</span>`).join('')}${'<span></span>'.repeat(lead)}${Array.from({ length:len }, (_, i) => { const x = new Date(a.getFullYear(), a.getMonth(), i + 1, 12), k = iso(x), e = ev(k), on = k === iso(sel);
        return `<button class="d num${e ? ' e' : ''}${e && e[3] ? ' x' : ''}${k === iso(TODAY) ? ' now' : ''}${on ? ' on' : ''}" data-d="${k}" aria-pressed="${on}" aria-label="${fmt(x, { weekday:'long', month:'long', day:'numeric' })}, ${e ? e[1] : 'nothing planned'}"><b>${i + 1}</b></button>`; }).join('')}</div><div class="sgc-sel" aria-live="polite">${selLine()}</div></div>`; },
    list:() => { const L = EV.filter(e => e[0].startsWith(iso(month).slice(0, 7)));
      return L.length ? `<div class="sgc-ls">${L.map(e => `<button class="sgc-lr" data-d="${e[0]}"><span class="num">${short(day(e[0]))}</span><span class="t"><span>${e[1]}</span>${e[3] ? '<i class="x"></i>' : ''}</span><span class="num tm">${e[2]}</span></button>`).join('')}</div>` : '<div class="sgc-none">Nothing planned this month</div>'; }
  };
  // the knob slides to the picked tab and takes its width
  const place = () => { const t = tabs.find(x => x.getAttribute('aria-selected') === 'true'); knob.style.left = t.offsetLeft + 'px'; knob.style.width = t.offsetWidth + 'px'; };
  // picking a day moves the small accent circle to it and the line under the hairline changes to it; a row in the list opens
  // its day in the calendar
  const choose = k => { sel = day(k); $$('.sgc-mo .d', inner).forEach(b => { const on = b.dataset.d === k; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); }); const l = $('.sgc-sel', inner); if (l) swap(l, selLine(), true); };
  const bind = el => { $$('.sgc-mo .d', el).forEach(b => b.onclick = () => choose(b.dataset.d)); $$('.sgc-lr', el).forEach(b => b.onclick = () => { sel = day(b.dataset.d); pick(tabs[1]); }); };
  // shows the view: the new one crossfades in over the old, which stays until it has faded, so no frame is empty; its days or
  // rows come in one after another, and the panel eases to the new view's height (grow())
  function show(){
    const old = inner; inner = html(`<div class="sgc-in fresh">${V[cur]()}</div>`); bind(inner);
    $$('.sgc-in.gone', panel).forEach(x => x.remove());
    old.classList.remove('fresh'); old.classList.add('gone'); old.inert = true; old.setAttribute('aria-hidden', 'true');
    old.parentElement.appendChild(inner);
    c.later(REDUCE ? 0 : 240, () => old.remove());
    if (!REDUCE){ const days = $$('.sgc-mo .d', inner); if (days.length) mxIn([...days, $('.sgc-sel', inner)], { ms:300, step:6, y:4, blur:0 }); else mxIn($$('.sgc-lr', inner), { ms:300, step:40, y:4, blur:0 }); }
  }
  function pick(t, focus){
    tabs.forEach(x => { const on = x === t; x.setAttribute('aria-selected', on); x.tabIndex = on ? 0 : -1; });
    panel.setAttribute('aria-labelledby', t.id); place(); hideTip();
    if (focus) t.focus({ preventScroll:true });
    if (t.dataset.v === cur) return; cur = t.dataset.v; root.dataset.v = cur; show();
  }
  // previous and next step a month; the title eases over to the new one
  const step = k => { month = new Date(month.getFullYear(), month.getMonth() + k, 1, 12); sel = firstPick(month); swap(title, fmt(month, { month:'long', year:'numeric' })); show(); };
  $('.sgc-pv', r).onclick = () => step(-1); $('.sgc-nx', r).onclick = () => step(1);
  tabs.forEach(t => t.onclick = () => pick(t));
  // the arrow keys move along the tabs and pick as they go; Home and End jump to the ends
  seg.onkeydown = e => {
    const i = tabs.indexOf(document.activeElement); if (i < 0) return;
    const go = { ArrowRight:i + 1, ArrowLeft:i - 1, Home:0, End:tabs.length - 1 }[e.key]; if (go === undefined) return;
    e.preventDefault(); pick(tabs[(go + tabs.length) % tabs.length], true);
  };
  inner.innerHTML = V.cal(); bind(inner); pick(tabs[1]); c.offs.push(grow(panel));
  knob.style.transition = 'none'; requestAnimationFrame(() => { place(); requestAnimationFrame(() => { knob.style.transition = ''; }); });
  const ro = new ResizeObserver(place); ro.observe(seg); c.offs.push(() => ro.disconnect());
  // the preview's story, on a calm loop: the calendar, the list, and back to the calendar
  c.story(async s => {
    await s.beat(4);
    await s.tap(tabs[0]); s.away(); await s.beat(5);
    await s.tap(tabs[1]); s.away(); await s.beat(5);
  });
});
/* ---------- Event calendar ---------- */
DM.def('event-calendar', (r, c) => {
  r.innerHTML = r.innerHTML.replace('{spark}', I('spark','xs'));
  const DAYS = ['Mon 19','Tue 20','Wed 21','Thu 22','Fri 23'], H0 = 9;
  const EV = [[0,9,1,'Standup','b'],[0,13,1.5,'Pricing workshop','p'],[1,10,1,'1:1 with Maya','l'],[1,14,2,'Focus: checkout','t'],[2,9,1,'Standup','b'],[2,11.5,1,'Agent demo','y'],[3,9,1,'Standup','b'],[3,12,1,'Lunch & learn','m'],[3,15,1.5,'Launch review','r'],[4,10,1.5,'Planning','p']];
  const grid = $('.ecx-grid', r);
  // an hour's height (--ph): 44px, or 56px on a narrow calendar where each 28px row is half an hour. Places are written in it,
  // so events keep their times when the calendar narrows or widens
  const PX = () => parseFloat(getComputedStyle(grid).getPropertyValue('--ph')) || 44, at = h => `calc(var(--ph) * ${h - H0} + 1px)`, tall = n => `calc(var(--ph) * ${n} - 3px)`;
  // the time column: an hour a row (9am), or on a narrow calendar half an hour a row (9:00, 9:30)
  $('.ecx-tm', r).innerHTML = Array.from({ length:16 }, (_, i) => { const h = H0 + Math.floor(i / 2), h12 = h > 12 ? h - 12 : h; return i % 2 ? `<span class="hf"><i class="n">${h12}:30</i></span>` : `<span><i class="w">${h12}${h >= 12 ? 'pm' : 'am'}</i><i class="n">${h12}:00</i></span>`; }).join('');
  grid.insertAdjacentHTML('beforeend', DAYS.map((d, i) => `<div class="ecx-day"><div class="ecx-dh${i === 0 ? ' t' : ''}">${d.split(' ')[0]} <b>${d.split(' ')[1]}</b></div><div class="ecx-col" data-d="${i}"></div></div>`).join('') + '<div class="ecx-scan"></div>');
  const col = i => $(`.ecx-col[data-d="${i}"]`, grid);
  /* a narrow calendar shows one day: the row of days picks it, and an answer from the agent opens the day it found */
  const days = $('.ecx-days', r);
  days.innerHTML = DAYS.map((d, i) => `<button aria-pressed="false" data-d="${i}"${i === 0 ? ' class="t"' : ''} aria-label="${['Monday','Tuesday','Wednesday','Thursday','Friday'][i]} ${d.split(' ')[1]} October"><span>${d.split(' ')[0]}</span><b>${d.split(' ')[1]}</b></button>`).join('');
  let day = -1;
  const narrow = () => !!days.getClientRects().length;
  function showDay(i){
    if (i === day) return; const was = day; day = i;
    $$('button', days).forEach(b => b.setAttribute('aria-pressed', +b.dataset.d === i));
    $$('.ecx-day', grid).forEach((d, k) => d.classList.toggle('on', k === i));
    if (was >= 0 && narrow()){ closePop(); enter(col(i).parentElement); }
  }
  $$('button', days).forEach(b => b.onclick = () => showDay(+b.dataset.d));
  const tm = h => { const hh = Math.floor(h), mm = Math.round((h - hh) * 60); return `${hh > 12 ? hh - 12 : hh}:${String(mm).padStart(2, '0')}`; };
  const ev = (e, cls = '') => html(`<button class="ecx-e ${cls}" style="top:${at(e[1])};height:${tall(e[2])};background:var(--p${e[4]}-bg);color:var(--p${e[4]})"><b>${e[3]}</b><span>${tm(e[1])} – ${tm(e[1] + e[2])}</span></button>`);
  const panel = $('.ecx', r), msg = $('.ecx-msg', r), pop = html('<div class="ecx-pop mx-pop" role="dialog" aria-label="Event"></div>'); panel.appendChild(pop);
  const WHO = [['MK','var(--av-l)','MK-g03'],['JO','var(--av-m)','JO-g01'],['DA','var(--av-b)'],['AR','var(--av-p)','AR-g02']], DAYN = ['Mon','Tue','Wed','Thu','Fri'];
  let openFor = null;
  const say = t => swap(msg, t);
  // closing gives the focus back to the event when it was in the card
  const closePop = () => { const back = pop.contains(document.activeElement) && openFor; pop.classList.remove('open'); if (openFor) openFor.classList.remove('on'); openFor = null; if (back && back.isConnected) back.focus({ preventScroll:true }); };
  /* the details card opens beside the event and stays inside the calendar */
  function openPop(el){
    const e = el._e; if (openFor === el){ closePop(); return; } if (openFor) openFor.classList.remove('on'); openFor = el; el.classList.add('on'); const n = 2 + e[3].length % 3, fresh = e[3] === 'New event';
    pop.innerHTML = `<div class="ecx-ph"><i style="background:var(--p${e[4]})"></i>${fresh ? '<input class="ecx-ti" placeholder="Add a title" aria-label="Event title">' : `<b>${e[3]}</b>`}<button class="ib ecx-px mx-press" aria-label="Close" data-tip="Close">${I('x','xs')}</button></div><div class="ecx-pt">${DAYN[e[0]]} ${DAYS[e[0]].split(' ')[1]} Oct · ${tm(e[1])} – ${tm(e[1] + e[2])}</div><div class="ecx-pw">${WHO.slice(0, n).map(w => AV(w[0], w[1], w[2])).join('')}<span class="muted">${n} people</span></div><div class="ecx-pa">${fresh ? '<button class="pill line sm ecx-del mx-press">Discard</button><button class="pill primary sm ecx-save">Save</button>' : `<button class="pill line sm ecx-prep mx-press">${I('spark','xs')}Prep notes</button><button class="pill primary sm">Join</button>`}</div>`;
    const pr = panel.getBoundingClientRect(), er = el.getBoundingClientRect(), w = 248;
    let x = er.right - pr.left + 8; if (x + w > pr.width - 16) x = er.left - pr.left - w - 8; x = Math.max(16, x);
    let y = er.top - pr.top; y = Math.max(16, Math.min(y, pr.height - pop.offsetHeight - 24));
    // (it scales and fades from the event's side, where Studio's popovers start)
    pop.style.left = x + 'px'; pop.style.top = y + 'px'; pop.style.setProperty('--origin', (x > er.left - pr.left ? 'left' : 'right') + ' top');
    pop.classList.remove('open'); void pop.offsetWidth; pop.classList.add('open'); hideTip();
    $('.ecx-px', pop).onclick = closePop;
    // Prep notes: its words shimmer while the agent writes; then the notes arrive above the buttons and the button stays, with
    // the green tick in place of its spark
    // (the button eases to the width of what it says now: mxWidth(), motion pieces)
    const relabel = (b, h) => { const w0 = b.offsetWidth; b.innerHTML = h; if (!REDUCE && w0) mxWidth(b, w0); };
    const prep = $('.ecx-prep', pop); if (prep) prep.onclick = () => { if (prep._busy) return; prep._busy = true; relabel(prep, '<span class="think on"><i></i><i></i><i></i><i></i></span><span class="shim">Writing</span>'); c.later(1200, () => { if (!prep.isConnected) return; const nt = html(`<div class="ecx-note">${I('spark','xs')}<span>Last week's decisions and 3 open questions.</span></div>`); prep.closest('.ecx-pa').before(nt); enter(nt); relabel(prep, I('check','xs') + 'Prep notes'); prep.classList.add('done'); prep.setAttribute('aria-disabled', 'true'); }); };
    const ti = $('.ecx-ti', pop); if (ti){ ti.focus({ preventScroll:true });
      const save = () => { const v = ti.value.trim() || 'Untitled'; e[3] = v; $('b', el).textContent = v; el.dataset.tip = v + ', ' + tm(e[1]); closePop(); say('Added ' + v + ', ' + DAYN[e[0]] + ' ' + tm(e[1])); };
      ti.onkeydown = k => { if (k.key === 'Enter') save(); if (k.key === 'Escape'){ el.remove(); closePop(); } };
      $('.ecx-save', pop).onclick = save; $('.ecx-del', pop).onclick = () => { el.remove(); closePop(); }; }
  }
  /* drag to another time or day, snapping to 15 minutes; a click without moving opens the details */
  const colX = i => col(i).getBoundingClientRect().left;
  function bind(el, e){ el._e = e; el.dataset.tip = e[3] + ', ' + tm(e[1]);
    // Enter or Space opens its card with the focus in it (a pointer opens it on release, below)
    el.onclick = k => { if (!k.isTrusted || k.detail) return; openPop(el); if (openFor === el){ const f = $('.ecx-ti', pop) || $('button', pop); if (f) f.focus({ preventScroll:true }); } };
    el.onpointerdown = d => { if (d.button || d.target.closest('.ecx-sg')) return; const sx = d.clientX, sy = d.clientY; let moved = false, nd = e[0], nh = e[1]; el.setPointerCapture(d.pointerId);
      el.onpointermove = m => { const dx = m.clientX - sx, dy = m.clientY - sy; if (!moved && Math.hypot(dx, dy) < 5) return; if (!moved){ moved = true; el.classList.add('drag'); closePop(); hideTip(); }
        nh = Math.max(H0, Math.min(H0 + 8 - e[2], e[1] + Math.round(dy / PX() * 4) / 4));
        const under = document.elementsFromPoint(m.clientX, m.clientY).find(x => x.classList && x.classList.contains('ecx-col')); if (under) nd = +under.dataset.d;
        el.style.transform = `translateX(${colX(nd) - colX(e[0])}px)`; el.style.top = at(nh); $('span', el).textContent = `${tm(nh)} – ${tm(nh + e[2])}`; };
      el.onpointerup = el.onpointercancel = () => { el.onpointermove = el.onpointerup = el.onpointercancel = null; if (!moved){ openPop(el); return; }
        el.classList.remove('drag'); el.style.transform = ''; const was = e[0] !== nd || e[1] !== nh; e[0] = nd; e[1] = nh; col(nd).appendChild(el); el.dataset.tip = e[3] + ', ' + tm(nh);
        if (was) say(`Moved ${e[3]} to ${DAYN[nd]} ${tm(nh)}`); }; }; }
  EV.forEach((e, i) => { const el = ev(e); col(e[0]).appendChild(el); enter(el, i * 30); bind(el, e); });
  showDay(0);
  /* now line on today's column */
  col(0).insertAdjacentHTML('beforeend', `<div class="ecx-now" style="top:calc(var(--ph) * ${10.7 - H0})" data-tip="Now, 10:42"></div>`);
  /* a dashed slot follows the pointer over free time; click it to add an event there */
  const ghost = html('<div class="ecx-ghost">+ New event</div>');
  $$('.ecx-col', grid).forEach(cl => {
    cl.onpointermove = m => { if (m.target !== cl || $('.ecx-e.drag', grid)){ ghost.remove(); return; } const h = H0 + Math.min(15, Math.floor((m.clientY - cl.getBoundingClientRect().top) / PX() * 2)) / 2;
      ghost.style.top = at(h); ghost._h = h; if (ghost.parentElement !== cl) cl.appendChild(ghost); };
    cl.onpointerleave = () => ghost.remove();
    cl.onclick = m => { if (m.target !== cl || ghost.parentElement !== cl) return; const e = [+cl.dataset.d, ghost._h, 1, 'New event', 'k']; ghost.remove(); const el = ev(e); cl.appendChild(el); enter(el); bind(el, e); openPop(el); };
  });
  c.on(document, 'pointerdown', d => { if (openFor && !pop.contains(d.target) && !openFor.contains(d.target)) closePop(); });
  c.on(document, 'keydown', k => { if (k.key === 'Escape') closePop(); });
  const ask = $('.ecx-ask', r);
  // the button keeps its spark, only the words crossfade
  const tell = t => swap(ask, I('spark','xs') + t, true);
  ask.onclick = () => c.run(async () => {
    $$('.ecx-e.sug', grid).forEach(x => x.remove());
    const w0 = ask.offsetWidth; ask.innerHTML = '<span class="think on"><i></i><i></i><i></i><i></i></span><span class="shim">Checking 4 calendars</span>'; if (!REDUCE && w0) mxWidth(ask, w0); const sc = $('.ecx-scan', grid); sc.classList.remove('go'); void sc.offsetWidth; sc.classList.add('go');
    await c.wait(1300);
    const S = [[2,13.5,.75,'Design review','b'],[4,13,.75,'Design review','b']];
    S.forEach((s, i) => { const el = ev(s, 'sug' + (i ? ' alt' : '')); if (!i) el.insertAdjacentHTML('beforeend', '<div class="ecx-sg"><button class="y">Book</button><button class="n">Other</button></div>'); col(s[0]).appendChild(el); el.style.animationDelay = i * 120 + 'ms'; el.style.height = 'auto'; el.style.minHeight = tall(s[2]); });
    { const w0 = ask.offsetWidth; ask.innerHTML = I('spark','xs') + 'Everyone is free Wed 1:30'; if (!REDUCE && w0) mxWidth(ask, w0); }
    showDay(S[0][0]);
    const best = $('.ecx-e.sug:not(.alt)', grid);
    $('.y', best).onclick = e => { e.stopPropagation(); best.classList.remove('sug'); best.style.background = 'var(--pb-bg)'; best.style.color = 'var(--pb)'; best.style.boxShadow = ''; $('.ecx-sg', best).remove(); enter(best); bind(best, S[0]); $$('.ecx-e.sug', grid).forEach(x => x.remove()); tell('Booked, invites sent to 4 people'); };
    $('.n', best).onclick = e => { e.stopPropagation(); const alt = $('.ecx-e.sug.alt', grid); best.remove(); alt.classList.remove('alt'); alt.insertAdjacentHTML('beforeend', '<div class="ecx-sg"><button class="y">Book</button></div>'); $('.y', alt).onclick = ev2 => { ev2.stopPropagation(); alt.classList.remove('sug'); alt.style.background = 'var(--pb-bg)'; alt.style.color = 'var(--pb)'; $('.ecx-sg', alt).remove(); bind(alt, S[1]); tell('Booked Fri 1:00, invites sent'); }; tell('Next best: Fri 1:00'); showDay(S[1][0]); };
  });
  // the preview asks the agent for a slot once on its own, unless you take over first
  c.auto(1200, () => ask.click());
});
/* ---------- Meeting card ---------- */
DM.def('meeting-card', (r, c) => {
  r.innerHTML = r.innerHTML.replace(/\{([\w-]+)\}/g, (m, k) => k === 'meet' ? BRAND.meet : I(k, k === 'clock' || k === 'chev-d' ? 'xs' : 's'));
  // the row runs 10:15 to 11:30 in minutes of the day; the meeting is 10:30 to 11:15, 45 minutes
  const FROM = 615, TO = 690, AT = 630, END = 675, URL = 'https://meet.google.com/nax-wqkf-stu';
  const pc = m => Math.min(100, Math.max(0, (m - FROM) / (TO - FROM) * 100));
  const clock = m => `${Math.floor(m / 60)}:${String(m % 60).padStart(2, '0')}`;
  const root = $('.mtx', r), st = $('.mtx-st', r), track = $('.mtx-track', r), blk = $('.mtx-blk', r), join = $('.mtx-join', r), jm = $('.mtx-jm', r), cp = $('.mtx-cp', r);
  const phase = m => m < AT ? 'soon' : m === AT ? 'start' : m < END ? 'live' : 'done';
  let was = 'soon', num = 10;
  // the chip: a new state fades in; within a state only the minutes change, and they roll
  const chip = (cls, inner) => { st.className = 'tag mtx-st' + (cls ? ' ' + cls : ''); st.innerHTML = `<span class="mtx-fade">${inner}</span>`; };
  const roll = n => { const el = $('.mtx-roll', st); if (el && n !== num) el.innerHTML = `<i class="in">${n}</i>`; num = n; };
  const set = m => {
    const ph = phase(m), p = pc(m);
    root.style.setProperty('--p', p + '%'); track.style.setProperty('--p', p + '%');
    blk.style.setProperty('--cut', Math.min(100, Math.max(0, (m - AT) / (END - AT) * 100)) + '%');
    const n = ph === 'soon' ? AT - m : END - m;
    if (ph !== was){
      if (ph === 'soon') chip('', `${I('clock', 'xs')}In <span class="mtx-roll num"><i>${n}</i></span> min`);
      if (ph === 'start') chip('ok', '<i class="dot"></i>Starting now');
      if (ph === 'live') chip('ok', `<i class="dot"></i>Live, <span class="mtx-roll num"><i>${n}</i></span> min left`);
      if (ph === 'done') chip('', 'Ended');
      num = n;
    } else roll(n);
    was = ph;
    root.classList.toggle('live', ph === 'start' || ph === 'live');
    root.classList.toggle('done', ph === 'done');
    join.disabled = jm.disabled = ph === 'done';
    track.setAttribute('aria-label', ph === 'done' ? 'The meeting ran 10:30 to 11:15 and has ended' : `Now ${clock(m)}. The meeting runs 10:30 to 11:15`);
  };
  set(620);
  // the button is as wide as its words and eases to its new width when they change, keeping no room for a longer one (owner, 18 Nov)
  const easeW = el => { let w = 0, busy = null; const ro = new ResizeObserver(() => { if (busy) return; const w1 = el.getBoundingClientRect().width;
    if (!REDUCE && w && Math.abs(w1 - w) > .5){ busy = el.animate([{ width:w + 'px' }, { width:w1 + 'px' }], { duration:340, easing:'cubic-bezier(.23,1,.32,1)' }); busy.finished.catch(() => {}).then(() => { busy = null; w = el.getBoundingClientRect().width; }); } w = w1; });
    ro.observe(el); c.offs.push(() => ro.disconnect()); };
  easeW(join);
  join.onclick = () => {
    join.classList.add('prs'); c.later(110, () => join.classList.remove('prs'));
    const lb = $('.lb', join); swap(lb, 'Opening Meet'); c.later(1600, () => swap(lb, 'Join'));
  };
  cp.onclick = () => copied(cp, URL, 'Copied');
  // the meeting's actions: the chevron flashes a check and says what happened
  const jmIc = jm.innerHTML;
  $$('.mtx-pop .mi', r).forEach(b => b.addEventListener('click', () => {
    if (b.dataset.a === 'Invitation copied'){ try { navigator.clipboard.writeText(`Pricing review, today 10:30 to 11:15\n${URL}`).catch(() => {}); } catch(e){} }
    clearTimeout(jm._t); c.later(140, () => { jm.innerHTML = I('check', 'xs'); jm.classList.add('done'); jm.dataset.tip = b.dataset.a; showTip(jm);
      jm._t = setTimeout(() => { jm.innerHTML = jmIc; jm.classList.remove('done'); delete jm.dataset.tip; if (tipFor === jm) hideTip(true); }, 1500); });
  }));
  c.offs.push(() => clearTimeout(jm._t));
  const who = $('.mtx-who', r);
  // the preview: the countdown, "Starting now", the meeting going by with the gone part hatched, then over
  c.story(async s => {
    await s.beat(2);
    for (let m = 621; m <= AT; m++){ await s.beat(1); set(m); }
    await s.beat(4);
    for (let m = AT + 3; m <= 651; m += 3){ await s.beat(1.2); set(m); }
    who.classList.add('hv'); await s.point($$('.av', who)[1]); await s.beat(3);
    who.classList.remove('hv'); await s.tap(cp); await s.beat(3);
    s.away();
    for (let m = 654; m <= END; m += 3){ await s.beat(1.2); set(m); }
    await s.beat(5);
  });
});