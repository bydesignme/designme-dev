// Generated from designme.dev by scripts/sync.mjs. Edit the site, then sync.
import { $, $$, DM, I, REDUCE, grow, hideTip, hoverGlide, html, mxIn, seg, swap } from '../core/core.js';
DM.def('segmented-control', (r, c) => {
  r.innerHTML = r.innerHTML.replace('{chev-l}', I('chev-l','xs')).replace('{chev-r}', I('chev-r','xs')).replace('{list}', I('list','s')).replace('{cal}', I('cal','s'));
  const uid = Math.random().toString(36).slice(2, 7);
  const seg = $('.sgc-seg', r), knob = $('.sgc-k', r), tabs = $$('[role="tab"]', seg), panel = $('.sgc-p', r), title = $('.sgc-r', r), root = $('.sgc', r) || r;
  root.dataset.v = 'cal';
  // Clean's one hover: a highlight that glides from row to row in the list (a day's hover is its own circle)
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
  const selLine = () => { const e = ev(iso(sel)); return `<span class="num">${short(sel)}</span><i${e && e[3] ? ' class="x"' : ''}></i>` + (e ? `<span class="t">${e[1]} <span>· ${e[2]}</span></span>` : '<span class="t none">Nothing planned</span>'); };
  const V = {
    cal:() => { const a = month, lead = (a.getDay() + 6) % 7, len = new Date(a.getFullYear(), a.getMonth() + 1, 0).getDate();
      return `<div class="sgc-cal"><div class="sgc-mo">${['M','T','W','T','F','S','S'].map(w => `<span class="w" aria-hidden="true">${w}</span>`).join('')}${'<span></span>'.repeat(lead)}${Array.from({ length:len }, (_, i) => { const x = new Date(a.getFullYear(), a.getMonth(), i + 1, 12), k = iso(x), e = ev(k), on = k === iso(sel);
        return `<button class="d num${e ? ' e' : ''}${e && e[3] ? ' x' : ''}${k === iso(TODAY) ? ' now' : ''}${on ? ' on' : ''}" data-d="${k}" aria-pressed="${on}" aria-label="${fmt(x, { weekday:'long', month:'long', day:'numeric' })}, ${e ? e[1] : 'nothing planned'}"><b>${i + 1}</b></button>`; }).join('')}</div><div class="sgc-sel" aria-live="polite">${selLine()}</div></div>`; },
    list:() => { const L = EV.filter(e => e[0].startsWith(iso(month).slice(0, 7)));
      return L.length ? `<div class="sgc-ls">${L.map(e => `<button class="sgc-lr" data-d="${e[0]}"><span class="num">${short(day(e[0]))}</span><span class="t"><i${e[3] ? ' class="x"' : ''}></i><span>${e[1]}</span></span><span class="num tm">${e[2]}</span></button>`).join('')}</div>` : '<div class="sgc-none">Nothing planned this month</div>'; }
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
