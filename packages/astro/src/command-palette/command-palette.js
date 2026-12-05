// Generated from designme.dev by scripts/sync.mjs. Edit the site, then sync.
import { $, $$, DM, I, REDUCE, byKey, grow, growFit, hoverGlide, html, iconSwap, reflow, swap } from '../core/core.js';
// marks what the query matched in a label: the query as one run where the label has it together (the first place it does),
// else the letters it matched in order, each at the first place it comes after the one before (as the filter finds them)
function cplMark(s, v){
  if (!v) return s;
  const lo = s.toLowerCase(), qv = v.toLowerCase(), at = lo.indexOf(qv), on = new Array(s.length).fill(false);
  if (at >= 0) on.fill(true, at, at + qv.length);
  else { let j = 0; for (const ch of qv){ j = lo.indexOf(ch, j); if (j < 0) return s; on[j++] = true; } }
  let h = '', open = false;
  for (let i = 0; i < s.length; i++){ if (on[i] !== open){ h += on[i] ? '<mark>' : '</mark>'; open = on[i]; } h += s[i]; }
  return h + (open ? '</mark>' : '');
}
DM.def('command-palette', (r, c) => {
  r.innerHTML = r.innerHTML.replace('{search}', I('search')).replace('{searchxs}', I('search','xs'));
  // Studio's one hover: a highlight that glides from row to row (hoverGlide)
  c.offs.push(hoverGlide($('.cpl-list', r), '.cpl-i'));
  // [group, icon, label, keys, hint]; each group's tiles take its hue
  const C = [
    ['Agent','spark','Audit this page for contrast',['⌘','J'],'WCAG AA'],
    ['Agent','wand','Tidy layer names in the selection',null,'12 layers'],
    ['Agent','code','Export tokens as CSS variables',null,'tokens.css'],
    ['Go to','layers','Pricing v4',['G','P'],'Page'],
    ['Go to','figma','Checkout flow',null,'Figma file'],
    ['Go to','book','Memory',null,'Team notes'],
    ['Actions','users','Invite a teammate',null,'Acme Labs'],
    ['Actions','gear','Agent settings',['⌘',',']],
    ['Actions','palette','Switch theme',null,'Light']
  ];
  const TONE = { Agent:'pl', 'Go to':'pb', Actions:'pt' };
  const q = $('.cpl-q', r), list = $('.cpl-list', r), st = $('.cpl-st', r);
  list.id = 'cpl-l-' + Math.random().toString(36).slice(2, 7); list.setAttribute('aria-label', 'Commands'); list.tabIndex = -1;
  q.setAttribute('role', 'combobox'); q.setAttribute('aria-expanded', 'true'); q.setAttribute('aria-controls', list.id); q.setAttribute('aria-autocomplete', 'list');
  let items = [], hi = 0, last = C.map(x => x[2]).join('|');
  const esc = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  // the highlight is drawn once and kept, so it glides from the row it was on to the one a search leaves highlighted
  const hl = html('<span class="cpl-hl"></span>');
  function paint(){
    const v = q.value.trim(), re = v ? new RegExp('(' + v.split('').map(esc).join(').*?(') + ')', 'i') : null;
    const m = C.filter(x => !re || re.test(x[2]));
    // the list moves only when it changes, not on every letter that keeps it as it is: rows that stay glide to their new
    // places, new ones rise in out of a short blur and the ones that went fade where they were (reflow(), owner's trial of
    // 26 Nov), and the box eases to its new height (grow(), below)
    const key = m.map(x => x[2]).join('|') + (v ? '|ask' : ''), fresh = key !== last && !!items.length; last = key;
    let h = '', g = '';
    m.forEach(x => { if (x[0] !== g){ g = x[0]; h += `<div class="cpl-g" data-k="g:${g}">${g}</div>`; } const label = cplMark(x[2], v), t = TONE[x[0]];
      h += `<button class="cpl-i" role="option" data-t="${x[2]}" data-k="${x[2]}"><span class="ic" style="--dm-tc:var(--dm-${t});--dm-tb:var(--dm-${t}-bg)">${I(x[1],'xs')}</span><span class="t">${label}</span>${x[4] ? `<span class="cpl-h">${x[4]}</span>` : ''}${x[3] ? `<span class="k">${x[3].map(k => `<span class="kbd">${k}</span>`).join('')}</span>` : ''}</button>`; });
    if (v) h += `<div class="cpl-g" data-k="g:Ask">Ask</div><button class="cpl-i ask" data-t="${v.replace(/"/g,'&quot;')}" data-k="ask" data-ask="1"><span class="ic">${I('spark','xs')}</span><span class="t">Ask the agent <span class="q">“${v.replace(/</g,'&lt;')}”</span></span><span class="kbd ent">↵</span></button>`;
    // (the rows are drawn again round the highlight, which stays where it is so its glide carries on)
    const draw = () => { [...list.children].forEach(x => { if (x !== hl) x.remove(); }); if (hl.parentNode !== list) list.prepend(hl); list.insertAdjacentHTML('beforeend', h); };
    if (fresh) reflow(() => $$('.cpl-i,.cpl-g', list), draw, { by:'data-k', root:list, host:list, blur:true }); else draw();
    items = $$('.cpl-i', list); hi = 0;
    // the search box keeps the focus and points at the highlighted row (aria-activedescendant), so the rows are not tab stops
    items.forEach((b, i) => { b.id = list.id + '-' + i; b.tabIndex = -1; b.setAttribute('role', 'option'); b.onmouseenter = () => move(i - hi); b.onclick = () => run(b); });
    if (!items.length) q.removeAttribute('aria-activedescendant'); move(0); edge();
  }
  function move(d){ if (!items.length) return; hi = (hi + d + items.length) % items.length; items.forEach((b, i) => { b.classList.toggle('hl', i === hi); b.setAttribute('aria-selected', i === hi); }); const b = items[hi]; q.setAttribute('aria-activedescendant', b.id); hl.style.top = b.offsetTop + 'px'; if (b.offsetTop < list.scrollTop || b.offsetTop + 36 > list.scrollTop + list.clientHeight) list.scrollTo({ top:b.offsetTop - 40, behavior:REDUCE ? 'auto' : 'smooth' }); }
  const edge = () => list.classList.toggle('more', list.scrollTop + list.clientHeight < list.scrollHeight - 2);
  c.on(list, 'scroll', edge, { passive:true });
  // a command that runs turns its tile into a spinner for a beat, then the footer says what ran
  // (nothing in it scales when pressed, owner 18 Nov)
  // (its glyph and the spinner crossfade, iconSwap(), and the footer's ↵ dips with it)
  // and then the palette closes into its field (below); from the keyboard, the focus goes to the field
  function run(b, byKey){
    const ic = $('.ic', b), was = ic.innerHTML; key('Enter'); iconSwap(ic, () => { ic.innerHTML = '<span class="spin"></span>'; }, { inner:true });
    clearTimeout(shutT);
    setTimeout(() => { if (ic.isConnected) iconSwap(ic, () => { ic.innerHTML = was; }, { inner:true }); swap(st, `<span class="dot"></span>${b.dataset.ask ? 'Sent to the agent' : 'Ran: ' + b.dataset.t}`, true);
      if (tg && !c.dead) shutT = setTimeout(() => close(byKey), REDUCE ? 0 : 900); }, REDUCE ? 0 : 650);
  }
  // the key hints answer the keys: the one pressed (↑, ↓, ↵ or esc) dips for a moment, as a key cap does (owner's trial, 26 Nov)
  function key(k){ const el = $(`.kbd[data-k="${k}"]`, r); if (!el) return; el.classList.add('kp'); clearTimeout(el._kp); el._kp = setTimeout(() => el.classList.remove('kp'), 140); }
  q.oninput = paint;
  // Escape clears the box first, and closes the palette once the box is empty
  q.onkeydown = e => { if (/^(ArrowDown|ArrowUp|Escape)$/.test(e.key)) key(e.key); if (e.key === 'ArrowDown'){ move(1); e.preventDefault(); } else if (e.key === 'ArrowUp'){ move(-1); e.preventDefault(); } else if (e.key === 'Enter' && items[hi]) run(items[hi], true); else if (e.key === 'Escape'){ if (q.value || !tg){ q.value = ''; paint(); } else close(true); } };
  paint();
  // no room is kept for a longer list (owner, 18 Nov): the box is as tall as what it shows and eases to its new height as a
  // search narrows or widens it (grow(), centred in its stage), once its entrance (which scales it) has ended
  const pal = r.classList.contains('cpl') ? r : $('.cpl', r);
  let growing = false;
  const growOn = () => { if (!growing || pal._grow || c.dead || !pal.isConnected) return; const w = $(':scope>.dm-grow', pal);
    if (!w) return c.offs.push(grow(pal));
    // (opened again, it fits its content from the first frame, as the scale it pops in with has its height already)
    pal.classList.add('growing'); const stop = growFit(pal, w); pal._grow = () => { stop(); pal._grow = null; pal.classList.remove('growing'); }; c.offs.push(pal._grow); };
  if (pal && r === c.st) Promise.resolve().then(() => Promise.all(pal.getAnimations().map(a => a.finished.catch(() => {})))).then(() => { growing = true; if (!shut) growOn(); });
  /* closed, it leaves a field in its place (.cpl-tg) with the ⌘K key: a click on the field, or ⌘K (Ctrl K) while the pointer or
     the focus is on the component, opens the palette out of it again, its box empty and the full list showing. A command that
     runs closes it once the footer has said what ran, and Escape on an empty box closes it. The stage keeps it centred, the
     palette or the field. Placed inside something else, with no field beside it, it stays open */
  const tg = pal && pal.parentElement && $(':scope>.cpl-tg', pal.parentElement);
  let shut = false, shutT = 0, ends = null;
  if (tg) c.on(pal, 'animationend', e => ends && ends(e));
  function close(focus){
    if (!tg || shut) return; shut = true; clearTimeout(shutT);
    const done = () => {
      if (!shut || c.dead) return;
      pal.classList.remove('out', 'in'); if (pal._grow) pal._grow(); pal.classList.add('shut');
      tg.hidden = false; tg.classList.remove('in'); void tg.offsetWidth; tg.classList.add('in'); tg.setAttribute('aria-expanded', 'false');
      if (focus) tg.focus({ preventScroll:true });
    };
    pal.classList.remove('in'); void pal.offsetWidth;
    if (REDUCE) return done();
    pal.classList.add('out'); ends = e => { if (e.target === pal && /cplout$/.test(e.animationName)){ ends = null; done(); } };
  }
  function open(focus){
    if (!tg || !shut) return; shut = false; ends = null; clearTimeout(shutT);
    tg.hidden = true; tg.classList.remove('in'); tg.setAttribute('aria-expanded', 'true');
    pal.classList.remove('shut', 'out'); growOn();
    // the box opens empty with the full list, its highlight on the first row at once
    q.value = ''; items = []; list.scrollTop = 0; hl.style.transition = 'none'; paint(); void hl.offsetWidth; hl.style.transition = '';
    if (!REDUCE){ void pal.offsetWidth; pal.classList.add('in'); }
    if (focus) q.focus({ preventScroll:true });
  }
  if (tg){
    tg.onclick = e => open(e.isTrusted);
    const area = c.st.closest('.stage') || c.st.parentElement || c.st;
    c.on(document, 'keydown', e => {
      if (!(e.metaKey || e.ctrlKey) || e.altKey || e.shiftKey || e.key.toLowerCase() !== 'k' || c.dead || !c.st.isConnected) return;
      if (!area.matches(':hover') && !c.st.contains(document.activeElement)) return;
      e.preventDefault(); if (e.isTrusted) c.mine = true;
      key('k'); if (shut) open(true); else close(true);
    });
  }
  // the preview's story: someone types "tok" and runs the token export, then looks for "invi" and runs the invite; clicking,
  // focusing or typing in it takes over, and what it had typed goes
  // (it closes into its field after each, and opens again: by ⌘K the first time, by a click on the field the second)
  c.story(async s => {
    await s.beat(3);
    await s.type(q, 'tok', { n:.36, each:paint });
    await s.beat(2); run(items[hi]);
    if (tg){ await s.until(() => shut); await s.beat(2); key('k'); open(); await s.beat(2); }
    else { await s.beat(4); await s.type(q, '', { n:.36, each:paint, clear:true }); await s.beat(1); }
    await s.type(q, 'invi', { n:.36, each:paint });
    await s.beat(2); run(items[hi]);
    if (tg){ await s.until(() => shut); await s.beat(3); await s.tap(tg); s.away(); await s.beat(3); }
    else await s.beat(4);
  });
});
