// Generated from designme.dev by scripts/sync.mjs. Edit the site, then sync.
import { $, $$, DM, I, REDUCE, enter, hold, html, iconSwap, mxT, swap } from '../core/core.js';
// Pause and Resume: the icon crossfades and the words ease the pill to their width (motion pieces, 26 Nov)
function alnPause(b, on, word){
  const ic = $('.mx-icon', b), w = $('.aln-pl', b);
  if (!ic || !w){ b.innerHTML = I(on ? 'play' : 'pause','xs') + (on ? 'Resume' : word); return; }
  iconSwap(ic, () => { ic.innerHTML = I(on ? 'play' : 'pause','xs'); }, { inner:true }); swap(w, on ? 'Resume' : word);
}
DM.def('parallel-agents', (r, c) => {
  r.innerHTML = r.innerHTML.replace('{users}', I('users')).replace('{pause}', I('pause','xs'));
  // each agent has a hue of its own (t names the palette slot): its badge, its track, its tag and its stretch of the relay line
  const L = [
    { n:'Researcher', ic:'search', t:'pb', acts:['Reading competitor sites','Comparing 5 pricing pages','Writing the brief'], log:['Read stripe.com/pricing','Read linear.app/pricing','Noted 3 patterns'] },
    { n:'Designer', ic:'palette', t:'pl', wait:'Waiting for the brief', acts:['Laying out pricing cards','Setting type and spacing','Exporting frames'], log:['Made 3 card variants','Applied spacing tokens','Exported 4 frames'] },
    { n:'Reviewer', ic:'eye', t:'pm', wait:'Waiting for the designer', acts:['Checking contrast','Checking copy','Signing off'], log:['Contrast passes AA','Fixed 2 lines of copy','Approved'] }
  ];
  const root = $('.aln', r), rows = $('.aln-rows', r), ct = $('.aln-ct', r), say = $('.aln-say', r), STEPS = L.length * 3;
  // a lane opens to show its log: what the agent has done so far, with the time of each step, or "No steps yet" before its
  // first one. One lane is open at a time, so the card stays close to its own height: opening one closes the one before it
  const unfold = (l, o) => { $('.fold', l.el).classList.toggle('shut', !o); $('.aln-row', l.el).setAttribute('aria-expanded', o); };
  L.forEach(l => {
    l.el = html(`<div class="aln-lane" data-s="queued" style="--dm-c:var(--dm-${l.t});--dm-cb:var(--dm-${l.t}-bg);--dm-cm:var(--dm-aln-${l.t},var(--dm-${l.t}))"><button class="aln-row mx-press" aria-expanded="false"><span class="aln-av">${I(l.ic)}</span><span class="aln-who"><span class="aln-n">${l.n}</span><span class="aln-a">${l.wait || 'Queued'}</span></span><span class="aln-tr" aria-hidden="true"><i></i><i></i><i></i></span><span class="aln-st"><span class="tag">Queued</span></span></button><div class="fold shut"><div><div class="aln-det"><div class="aln-none">No steps yet</div></div></div></div></div>`);
    rows.appendChild(l.el); const f = $('.fold', l.el);
    $('.aln-row', l.el).onclick = () => { const o = f.classList.contains('shut'); L.forEach(x => { if (x !== l) unfold(x, false); }); unfold(l, o); };
  });
  const TAG = { queued:'<span class="tag">Queued</span>', waiting:`<span class="tag">${I('clock','xs')}Waiting</span>`, working:'<span class="tag aln-tg"><span class="spin"></span>Working</span>', paused:'<span class="tag warn">Paused</span>', done:`<span class="tag ok">${I('check','xs')}Done</span>` };
  const state = (l, s) => { l.el.dataset.s = s; const t = $('.aln-st', l.el); t.innerHTML = TAG[s]; enter(t.firstElementChild); };
  const act = (l, t, live) => { const a = $('.aln-a', l.el); a.classList.toggle('live', !!live); a.classList.toggle('shim', !!live); swap(a, t); };
  let paused = false, secs = 0, finished = false, steps = 0, hand = '', hands = 0;
  const count = () => swap(ct, `${steps} of ${STEPS} steps`);
  const clk = () => Math.floor(secs / 60) + ':' + String(secs % 60).padStart(2, '0'), lc = t => t.charAt(0).toLowerCase() + t.slice(1);
  // the line under the lanes (shown in Studio's foot strip): the hand-off under way, else what the agent at work last did,
  // and once the run is done, how it went
  const tell = () => { if (!say) return;
    if (finished) return swap(say, `${I('check','xs')}Done in ${clk()} · ${STEPS} steps · ${hands} hand-off${hands === 1 ? '' : 's'}`, true);
    if (paused) return swap(say, `Paused at ${clk()}`);
    if (hand) return swap(say, hand);
    const w = L.find(l => l.running);
    swap(say, w ? (w.did ? `${w.n}: ${lc(w.did)}` : `${w.n} started: ${lc(w.acts[0])}`) : steps ? `${steps} of ${STEPS} steps` : `${L.length} agents queued`); };
  const pb = $('.aln-pause', r);
  // Pause all is the white outlined secondary (owner, 23 Nov); inside Agent harness (Phase II) it keeps its grey one for now
  if (r.closest('.ahx')) pb.classList.replace('line', 'soft');
  // (a hand-off under way holds too: its light stops where it is and carries on with the agents)
  const strokes = new Set();
  pb.onclick = () => { paused = !paused; alnPause(pb, paused, 'Pause all'); swap($('.aln-t', r), paused ? 'All agents paused' : '3 agents working');
    L.forEach(l => { if (l.running){ state(l, paused ? 'paused' : 'working'); $('.aln-a', l.el).classList.toggle('shim', !paused); } });
    strokes.forEach(a => paused ? a.pause() : a.play()); tell(); };
  c.every(1000, () => { if (!paused && !finished){ secs++; $('.aln-m', r).textContent = clk(); } });
  // time only passes for the agents while they aren't paused; each() hears how far through the wait they are
  const hold = async (ms, each) => { let t = 0; while (t < ms){ await c.wait(100); if (!paused){ t += 100; each && each(t / ms); } } };
  // (an agent that starts while every agent is paused starts paused)
  async function work(l){
    l.running = true; l.did = ''; state(l, paused ? 'paused' : 'working'); tell();
    const bars = $$('.aln-tr i', l.el), det = $('.aln-det', l.el);
    for (let i = 0; i < 3; i++){
      bars[i].classList.add('run'); act(l, l.acts[i], true); if (paused) $('.aln-a', l.el).classList.remove('shim');
      await hold(1500, p => bars[i].style.setProperty('--dm-p', p.toFixed(3)));
      bars[i].classList.replace('run', 'on'); steps++; count(); l.did = l.log[i]; tell();
      // the step joins the log: the first takes the place of "No steps yet", the next ones open their room as they come, so
      // an open lane grows smoothly
      const d = html(`<div><span>${l.log[i]}</span><span class="muted">${secs}s</span></div>`), none = $('.aln-none', det);
      if (none) none.replaceWith(d); else { det.appendChild(d); if (!REDUCE && !$('.fold', l.el).classList.contains('shut')){ const h = d.getBoundingClientRect().height; d.animate([{ height:'0px', paddingTop:'0px', paddingBottom:'0px' }, { height:h + 'px' }], { duration:mxT(d, '--dm-t', 300), easing:mxT(d, '--dm-ease', 'ease') }); } }
      enter(d);
    }
    l.running = false; act(l, l.log[2]); state(l, 'done'); tell();
  }
  // the relay line draws itself from one badge down to the next, the badge it reaches rings, and the stroke stays as the lit
  // stretch: one line from badge to badge that follows them as the hand-off line opens and shuts (the grey under it steps aside)
  const links = [];
  const place = k => { const rr = rows.getBoundingClientRect(), a = $('.aln-av', k.from.el).getBoundingClientRect(), b = $('.aln-av', k.to.el).getBoundingClientRect();
    const y0 = a.bottom - rr.top + 4, y1 = b.top - rr.top - 4; k.pk.style.top = y0 + 'px'; k.pk.style.height = Math.max(0, y1 - y0) + 'px'; };
  // (placed every frame, not only when the list changes size: one lane closing as another opens moves the badges while the
  // list keeps its height)
  c.loop(() => { links.forEach(place); });
  // the stroke's timing is the run's own (hold), so it holds with Pause all and never waits on the browser drawing frames
  async function carry(from, to){
    const k = { from, to, pk:html(`<span class="aln-pk" aria-hidden="true" style="--dm-from:var(--dm-aln-${from.t},var(--dm-${from.t}));--dm-to:var(--dm-aln-${to.t},var(--dm-${to.t}))"></span>`) };
    rows.appendChild(k.pk); links.push(k); place(k);
    if (REDUCE) return;
    const an = k.pk.animate([{ transform:'scaleY(0)' }, { transform:'scaleY(1)' }], { duration:800, easing:'cubic-bezier(.65,0,.35,1)', fill:'backwards' });
    if (paused) an.pause(); strokes.add(an);
    await hold(800); strokes.delete(an); try { an.finish(); } catch(e){}
  }
  // the receiver starts the moment the light reaches its badge; the hand-off's line closes behind it while it works
  async function handoff(from, to, txt){
    const h = html(`<div class="fold shut aln-hf" style="--dm-from:var(--dm-${from.t});--dm-to:var(--dm-${to.t})"><div><div class="aln-hand"><b class="f">${from.n}</b> handed ${txt} to <b class="t">${to.n}</b></div></div></div>`);
    to.el.before(h); void h.offsetWidth; h.classList.remove('shut'); enter($('.aln-hand', h), 80); hand = `${from.n} handed ${txt} to ${to.n}`; hands++; tell();
    await hold(REDUCE ? 0 : 500); await carry(from, to);
    from.el.classList.add('sent'); h.classList.add('lit'); to.el.classList.add('got');
    const av = $('.aln-av', to.el); av.classList.add('ping'); c.later(950, () => av.classList.remove('ping'));
    (async () => { await hold(1300); h.classList.add('shut'); if (hand === `${from.n} handed ${txt} to ${to.n}`) hand = ''; tell(); await c.wait(REDUCE ? 0 : 700); h.remove(); })().catch(() => {});
  }
  c.run(async () => {
    // the two agents further down wait from the start, each for the one before it
    [L[1], L[2]].forEach(l => state(l, 'waiting'));
    await c.wait(600);
    const r1 = work(L[0]);
    await r1; await handoff(L[0], L[1], 'the brief');
    await work(L[1]); await handoff(L[1], L[2], '4 frames');
    await work(L[2]);
    finished = true; root.classList.add('fin'); $('.aln-ic', r).innerHTML = I('ok'); enter($('.aln-ic', r).firstElementChild);
    swap($('.aln-t', r), 'All 3 agents finished'); pb.remove(); tell();
  });
});
