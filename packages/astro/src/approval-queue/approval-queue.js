// Generated from designme.dev by scripts/sync.mjs. Edit the site, then sync.
import { $, $$, DM, I, REDUCE, enter, grow, hoverGlide, html, swap, tip } from '../core/core.js';
DM.def('approval-queue', (r, c) => {
  // the one hover: a highlight that glides from row to row (hoverGlide, .mx-glide); the open run keeps its own fill
  c.offs.push(hoverGlide($('.aib', r), '.aib-i', { keep:'.mv,.open' }));
  // the runs, grouped by what they need: one waits for approval, one failed and can be retried, two are running with their
  // clocks, two are done
  const A = { 'Design agent':['D','var(--dm-av-l)'], 'Build agent':['B','var(--dm-av-m)'], 'Research agent':['R','var(--dm-av-t)'], 'Copy agent':['C','var(--dm-av-p)'], 'QA agent':['Q','var(--dm-av-b)'] };
  const R = [
    { id:'pub', t:'Publish the pricing page', a:'Design agent', g:'needs', why:'Waiting for your approval', d:{ needs:'Publishes 6 frames to designme.studio/pricing', run:'Approved by you · Design agent', done:'6 frames live on designme.studio/pricing' } },
    { id:'tok', t:'Export tokens to CSS', a:'Build agent', g:'needs', fail:true, why:'Failed: rate limited by Figma', tip:'Figma answered 429 at 10:42. Safe to retry', d:{ needs:'Figma answered 429 at 10:42. Safe to retry', run:'Retried by you · Build agent', done:'42 tokens written to tokens.css' } },
    { id:'cards', t:'Rework the plan cards', a:'Design agent', g:'run', sec:102, doing:'Editing frame 3 of 6', d:{ run:'Design agent · Pricing v5 in Figma', done:'6 frames updated in Pricing v5' } },
    { id:'cmp', t:'Compare 3 competitor pages', a:'Research agent', g:'run', sec:38, doing:'Reading page 3 of 3', d:{ run:'Research agent · Stripe, Linear and Notion', done:'Notes on 3 pages added to the brief' } },
    { id:'copy', t:'Rewrite plan descriptions', a:'Copy agent', g:'done', ago:'12m ago', d:{ done:'3 descriptions rewritten in 2m 10s' } },
    { id:'aud', t:'Audit pricing contrast', a:'QA agent', g:'done', ago:'25m ago', d:{ done:'All 14 colour pairs pass AA' } }
  ];
  const GR = [['needs', 'Needs you'], ['run', 'Running'], ['done', 'Done']];
  const gs = $('.aib-gs', r);
  // the panel fits its rows at every moment (owner, 18 Nov: no room kept for a group that has gone): as a group goes or
  // comes back, its height eases with grow(), and it stays centred in its stage
  const ib = r.classList.contains('aib') ? r : $('.aib', r);
  // the head has a neutral mark in a tile, the column the agents' marks sit in (owner, 18 Nov)
  if (ib) $('.aib-h', ib).prepend(html(`<span class="aib-hi" aria-hidden="true">${I('mail')}</span>`));
  if (ib) c.offs.push(grow(ib));
  gs.innerHTML = GR.map(([k, n]) => `<section class="aib-g" data-g="${k}" aria-label="${n}"><div class="aib-gh"><span>${n}</span><span class="n"></span></div><div class="aib-gl" role="list"></div></section>`).join('');
  const clock = s => Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
  const meta = x => x.g === 'needs' ? x.why : x.g === 'run' ? x.doing : x.a;
  const right = x => x.g === 'needs' ? (x.fail ? `<button class="pill sm aib-go" aria-label="Retry ${x.t}">${I('refresh','xs')}Retry</button>` : `<button class="pill primary sm aib-go" aria-label="Approve ${x.t}">Approve</button>`)
    : x.g === 'run' ? `<span class="spin"></span><span class="num aib-ck">${clock(x.sec)}</span>` : `<span class="ok">${I('ok','xs')}</span><span>${x.ago}</span>`;
  // a run opens where it is: a click on its row shows one more line under its words (what approving does, why it failed,
  // where it is working, what it made), and closes the run that was open, so the list stays close to its own height
  const detail = x => x.d[x.g] || '';
  function open(x, o){
    x.open = o; x.el.classList.toggle('open', o); const t = $('.aib-t', x.el), f = $('.aib-d', x.el);
    t.setAttribute('aria-expanded', o); f.classList.toggle('shut', !o); f.inert = !o;
    // (the open run says in its line what its tooltip says, so the tooltip rests while it is open)
    const sp = $('.aib-t span', x.el); if (o) delete sp.dataset.tip; else if (x.tip && x.g === 'needs') sp.dataset.tip = x.tip;
  }
  function row(x){
    const [m, col] = A[x.a];
    x.el = html(`<div class="aib-i" role="listitem"><span class="aib-av" style="background:${col};color:${col.replace(')', '-ink)')}" aria-hidden="true">${m}</span><span class="aib-t" role="button" tabindex="0" aria-expanded="false" aria-controls="aib-d-${x.id}"><b>${x.t}</b><span></span></span><span class="aib-r"></span><div class="fold shut aib-d" id="aib-d-${x.id}" inert><div><p></p></div></div></div>`);
    c.on(x.el, 'click', e => { if (e.target.closest('button')) return; const o = !x.open; R.forEach(y => { if (y !== x && y.open) open(y, false); }); open(x, o); });
    c.on($('.aib-t', x.el), 'keydown', e => { if (e.key === 'Enter' || e.key === ' '){ e.preventDefault(); x.el.click(); } });
    update(x, true); return x.el;
  }
  function update(x, now){
    const el = x.el, sp = $('.aib-t span', el), rr = $('.aib-r', el), dp = $('.aib-d p', el);
    el.classList.toggle('fail', !!x.fail && x.g === 'needs');
    if (x.tip && x.g === 'needs' && !x.open) sp.dataset.tip = x.tip; else delete sp.dataset.tip;
    if (now){ sp.textContent = meta(x); rr.innerHTML = right(x); dp.textContent = detail(x); } else { swap(sp, meta(x)); rr.innerHTML = right(x); enter(rr); swap(dp, detail(x)); }
    const b = $('.aib-go', el); if (b) b.onclick = () => act(x);
  }
  const list = g => $(`.aib-g[data-g="${g}"] .aib-gl`, gs);
  R.forEach(x => list(x.g).appendChild(row(x)));
  function counts(){
    // each group shows its count, and a group with nothing in it goes away
    GR.forEach(([k]) => { const n = R.filter(x => x.g === k).length, sec = $(`.aib-g[data-g="${k}"]`, gs); $('.n', sec).textContent = n; sec.hidden = !n; });
  }
  counts();
  // a run that moves glides to its place in the new group: rows and group titles are measured before and after, and eased
  // from where they were; the moving row rides above the rest, and a group that comes back fades in
  const ease = getComputedStyle(r).getPropertyValue('--dm-ease').trim() || 'ease';
  const shown = () => $$('.aib-g:not([hidden]) .aib-gh,.aib-g:not([hidden]) .aib-i', gs);
  function move(x, g){
    const first = new Map(shown().map(e => [e, e.getBoundingClientRect().top]));
    x.g = g; update(x); list(g).prepend(x.el); counts();
    if (REDUCE) return;
    x.el.classList.add('mv'); c.later(440, () => x.el.classList.remove('mv'));
    shown().forEach(e => { if (!first.has(e)) return enter(e); const d = first.get(e) - e.getBoundingClientRect().top; if (Math.abs(d) > 1) e.animate([{ transform:`translateY(${d}px)` }, { transform:'none' }], { duration:420, easing:ease }); });
  }
  // every running run's clock ticks
  c.every(1000, () => R.forEach(x => { if (x.g === 'run'){ x.sec++; const ck = $('.aib-ck', x.el); if (ck) ck.textContent = clock(x.sec); } }));
  // Approve starts the run and Retry tries a failed one again; either runs, then lands in Done
  function act(x){
    const retry = !!x.fail; x.fail = false; x.sec = 0; x.doing = retry ? 'Retrying the export' : 'Publishing to designme.studio/pricing';
    move(x, 'run');
    c.later(retry ? 5000 : 4000, () => { x.ago = 'Just now'; move(x, 'done'); });
  }
  // the research run finishes on its own while you look
  c.later(6000, () => { const x = R.find(y => y.id === 'cmp'); if (x.g === 'run'){ x.ago = 'Just now'; move(x, 'done'); } });
  // the preview's story: read why the export failed, approve the publish, and retry the export
  c.story(async s => {
    const by = id => R.find(x => x.id === id);
    await s.beat(3);
    await s.point($('.aib-t span', by('tok').el)); await s.beat(3);
    await s.tap($('.aib-go', by('pub').el)); s.away(); await s.beat(5);
    await s.tap($('.aib-go', by('tok').el)); s.away();
    await s.until(() => by('tok').g === 'done' && by('pub').g === 'done'); await s.beat(3);
  });
});
