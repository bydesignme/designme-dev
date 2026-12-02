TPLS["stat-cards"] = "<div class=\"scx\">\n  <div class=\"scx-h\"><b class=\"scx-t\">Workspace</b><div class=\"seg2 scx-sg\" role=\"group\" aria-label=\"Period\"><button aria-pressed=\"false\" data-v=\"0\">7 days</button><button aria-pressed=\"true\" data-v=\"1\">30 days</button><button aria-pressed=\"false\" data-v=\"2\">Quarter</button></div></div>\n  <div class=\"scx-grid\"></div>\n</div>";
TPLS["health-score"] = "<div class=\"hsc-dm dm\"><div class=\"dm-main\">\n  <div class=\"hsc panel\" role=\"group\" aria-label=\"Account health\">\n    <div class=\"hsc-ac\"><b></b><span></span></div>\n    <div class=\"hsc-h\">\n      <div class=\"hsc-ring\" role=\"img\" aria-label=\"Health score\"><svg viewBox=\"0 0 44 44\" aria-hidden=\"true\"><circle class=\"tr\" cx=\"22\" cy=\"22\" r=\"18\"/><circle class=\"fl\" cx=\"22\" cy=\"22\" r=\"18\" stroke-dasharray=\"113.1\" stroke-dashoffset=\"113.1\"/></svg><b class=\"num\" aria-hidden=\"true\">0</b></div>\n      <div class=\"hsc-ht\"><b class=\"hsc-vd\"></b><span class=\"hsc-sub\"></span><span class=\"hsc-dl num\"></span></div>\n    </div>\n    <div class=\"hsc-l\"></div>\n    <div class=\"hsc-s\"><span class=\"hsc-say\"><svg class=\"i s\"><use href=\"#v2i-spark\"/></svg><span class=\"hsc-st\"></span></span><button type=\"button\" class=\"pill primary sm hsc-go\"></button></div>\n    <p class=\"hsc-sr\" aria-live=\"polite\"></p>\n  </div>\n  </div>\n  <div class=\"demo\"><div class=\"seg2\" role=\"group\" aria-label=\"Account\"><button aria-pressed=\"false\" data-v=\"0\">Healthy</button><button aria-pressed=\"true\" data-v=\"1\">Watch</button><button aria-pressed=\"false\" data-v=\"2\">At risk</button></div></div>\n</div>";
TPLS["line-chart"] = "<div class=\"lnx panel\">\n  <div class=\"lnx-h\">\n    <div class=\"lnx-tl\"><span class=\"lnx-t\">Active editors</span><button class=\"lnx-pk\" data-pop=\"#lnx-pp\" aria-haspopup=\"menu\" aria-expanded=\"false\"><span class=\"lnx-mk\" aria-hidden=\"true\"></span><span class=\"lnx-pn\"></span><svg class=\"i xs\"><use href=\"#v2i-chev-d\"/></svg></button></div>\n    <div class=\"seg2 lnx-rg\" role=\"group\" aria-label=\"Range\"><button aria-pressed=\"true\" data-v=\"d\">Day</button><button aria-pressed=\"false\" data-v=\"w\">Week</button><button aria-pressed=\"false\" data-v=\"m\">Month</button></div>\n  </div>\n  <div class=\"pop lnx-pp\" id=\"lnx-pp\" role=\"menu\" aria-label=\"Project\"></div>\n  <div class=\"lnx-pl\">\n    <div class=\"lnx-y num\" aria-hidden=\"true\"></div>\n    <div class=\"lnx-ch\" tabindex=\"0\" role=\"group\" aria-roledescription=\"line chart\"><svg class=\"lnx-svg\" aria-hidden=\"true\"></svg><span class=\"lnx-x\"></span><span class=\"lnx-pt\" style=\"color:var(--lnx-cmp)\"></span><span class=\"lnx-pt\" style=\"color:var(--lnx-line)\"></span><span class=\"lnx-now\"></span><span class=\"lnx-aim\" aria-hidden=\"true\"></span><div class=\"lnx-tt\" aria-hidden=\"true\"><div class=\"lnx-tt-h\"></div><div class=\"lnx-tt-r\"><i></i><span></span><b class=\"num\"></b></div><div class=\"lnx-tt-r c\"><i></i><span></span><b class=\"num\"></b></div></div></div>\n    <div class=\"lnx-ax num\" aria-hidden=\"true\"></div>\n  </div>\n  <div class=\"lnx-lg\"><button class=\"lnx-k\" aria-pressed=\"true\" data-s=\"a\"><i></i><span></span></button><button class=\"lnx-k p\" aria-pressed=\"true\" data-s=\"p\"><i></i><span>Projected</span></button><button class=\"lnx-k c\" aria-pressed=\"true\" data-s=\"b\"><i></i><span></span></button></div>\n  <p class=\"lnx-sr\" aria-live=\"polite\"></p>\n  <div class=\"lnx-sr\"><table></table></div>\n</div>";

/* ---------- Line chart ---------- */
DM.def('line-chart', (r, c) => {
  r.innerHTML = r.innerHTML.replace('{chev}', I('chev-d','xs'));
  const root = $('.lnx', r), ch = $('.lnx-ch', r), svg = $('.lnx-svg', r), yl = $('.lnx-y', r), ax = $('.lnx-ax', r), tt = $('.lnx-tt', r);
  const mark = $('.lnx-now', r), guide = $('.lnx-x', r), [pc, pm] = $$('.lnx-pt', r), pk = $('.lnx-pk', r), pp = $('.lnx-pp', r), live = $('p.lnx-sr', r), tab = $('.lnx-sr table', r);
  // the projects the picker offers: name, mark, the mark's colour, and how big each is next to the website
  const PJ = [['Website', 'W', 'b', 1], ['Mobile app', 'M', 'l', .58], ['Docs', 'D', 'm', .27]];
  // a small seeded wobble, so each project's numbers differ but are the same on every visit
  const wob = (s, i) => { const x = Math.sin(s * 91.7 + i * 12.9898) * 43758.5453; return x - Math.floor(x) - .5; };
  const HRS = Array.from({ length:24 }, (_, h) => (h % 12 || 12) + (h < 12 ? 'am' : 'pm'));
  const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
  // editors at work: an hour of today (it is 2pm on Thursday 19 November), a day of this week, a day of this month. November
  // starts on a Sunday and October on a Thursday, so their weekends fall on different days
  const RG = {
    d:{ pts:HRS, ax:HRS, now:14, a:'Today', b:'Yesterday', each:'Hour', what:'today against yesterday', grid:[1, 2, 3, 4, 6, 12],
      base:[110, 80, 64, 58, 62, 96, 210, 460, 820, 1120, 1290, 1360, 1180, 1260, 1330, 1250, 1130, 960, 720, 510, 360, 260, 190, 140], ka:1.05, kb:.93 },
    w:{ pts:DAYS, ax:DAYS.map(d => d.slice(0, 3)), now:3, a:'This week', b:'Last week', each:'Day', what:'this week against last week', grid:[1],
      base:[4380, 4720, 4610, 4890, 4420, 1680, 1240], ka:1.04, kb:.92 },
    m:{ pts:Array.from({ length:30 }, (_, d) => 'Nov ' + (d + 1)), ax:Array.from({ length:30 }, (_, d) => 'Nov ' + (d + 1)), now:18, a:'This month', b:'Last month', each:'Day', what:'this month against last month', grid:[1, 7, 14],
      base:Array.from({ length:30 }, (_, d) => d % 7 === 0 || d % 7 === 6 ? 1500 : 4500), baseB:Array.from({ length:30 }, (_, d) => (4 + d) % 7 === 0 || (4 + d) % 7 === 6 ? 1450 : 4400), ka:1.02, kb:.95 }
  };
  /* the rest of the period is projected from now: the latest value carried forward along the shape the period before took over
     the same points (the month along its own weekdays, as October's weekends fall on other dates) */
  const data = (p, k) => { const g = RG[k], [, , , sz] = PJ[p];
    const va = g.base.slice(0, g.now + 1).map((v, i) => Math.round(v * g.ka * sz * (1 + wob(p + 1, i) * .14)));
    const vb = (g.baseB || g.base).map((v, i) => Math.round(v * g.kb * sz * (1 + wob(p + 7, i) * .14)));
    const shape = g.baseB ? g.base.map((v, i) => v * (1 + wob(p + 13, i) * .06)) : vb;
    return { ...g, va, vb, vp:vb.map((_, i) => i < g.now ? null : Math.round(va[g.now] * shape[i] / shape[g.now])) }; };
  const fmt = n => n.toLocaleString('en-US');
  const kf = n => n >= 1000 ? (n / 1000).toFixed(1).replace(/\.0$/, '') + 'k' : String(n);
  // the top of the scale: a round step that gives three or four bands above zero, with a little room over the highest value
  const scale = m => { const raw = m / 4, p = 10 ** Math.floor(Math.log10(raw || 1)), s = [1, 2, 2.5, 5, 10].map(k => k * p).find(k => k >= raw); return { s, top:Math.ceil(m * 1.04 / s) * s }; };
  const uid = 'lnx' + Math.random().toString(36).slice(2, 8);
  let pj = 0, rg = 'd', D = null, S = null, shown = 1, at = -1, clip = null;
  // which lines show: the legend turns each on and off, and one always stays on
  const on = { a:true, p:true, b:true }, keys = $$('.lnx-k', r);
  // where things go: the points spread over the plot's width, less the ring's half when the line ends on the last point
  const geo = () => { const W = ch.clientWidth, H = ch.clientHeight, n = D.pts.length - 1, xr = W - (D.now === n ? 6 : 0);
    return { W, H, n, xr, X:i => i / n * xr, Y:v => H - v / S.top * H }; };
  function draw(){
    if (!D || !ch.clientWidth) return;
    const { W, H, n, xr, X, Y } = geo(), A = D.va;
    const path = vs => vs.map((v, i) => `${i ? 'L' : 'M'}${X(i).toFixed(1)} ${Y(v).toFixed(1)}`).join('');
    // a gridline every few points, as many as fit about 40px apart
    const k = D.grid.find(g => g * xr / n >= 40) || D.grid[D.grid.length - 1];
    const gl = []; for (let i = 0; i <= n; i += k){ const x = Math.round(X(i)) + .5; gl.push(`<line class="gl" x1="${x}" x2="${x}" y1="0" y2="${H}"/>`); }
    svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
    const P = D.vp.slice(D.now), pPath = P.map((v, j) => `${j ? 'L' : 'M'}${X(D.now + j).toFixed(1)} ${Y(v).toFixed(1)}`).join('');
    svg.innerHTML = `<defs><linearGradient id="${uid}g" x1="0" x2="0" y1="0" y2="1"><stop offset="0" style="stop-color:var(--lnx-line);stop-opacity:var(--lnx-fill)"/><stop offset="1" style="stop-color:var(--lnx-line);stop-opacity:0"/></linearGradient>`
      + `<linearGradient id="${uid}p" x1="0" x2="0" y1="0" y2="1"><stop offset="0" style="stop-color:var(--lnx-line);stop-opacity:var(--lnx-pfill)"/><stop offset="1" style="stop-color:var(--lnx-line);stop-opacity:0"/></linearGradient>`
      + `<clipPath id="${uid}c"><rect x="-8" y="-8" height="${H + 16}" width="${(W + 16) * shown}"/></clipPath></defs>` + gl.join('')
      + `<g clip-path="url(#${uid}c)"><path class="cmp" d="${path(D.vb)}"/>`
      + (P.length > 1 ? `<path class="par" d="${pPath}L${X(n).toFixed(1)} ${H}L${X(D.now).toFixed(1)} ${H}Z" fill="url(#${uid}p)"/>` : '')
      + `<path class="ar" d="${path(A)}L${X(D.now).toFixed(1)} ${H}L0 ${H}Z" fill="url(#${uid}g)"/>${P.length > 1 ? `<path class="prj" d="${pPath}"/>` : ''}<path class="ln" d="${path(A)}"/></g>`;
    clip = $('rect', svg);
    mark.style.left = X(D.now) + 'px'; mark.style.top = Y(A[D.now]) + 'px'; mark.style.opacity = shown * (W + 16) - 8 >= X(D.now) ? 1 : 0;
    // the values on the left, top to bottom
    yl.innerHTML = Array.from({ length:S.top / S.s + 1 }, (_, j) => `<span>${kf(S.top - j * S.s)}</span>`).join('');
    // the axis: the first and last points, and Now under its own point (or the last point named Now when the line ends there)
    ax.innerHTML = `<span class="lnx-a">${D.ax[0]}</span><span class="lnx-z${D.now === n ? ' lnx-nw' : ''}">${D.now === n ? 'Now' : D.ax[n]}</span>${D.now < n ? '<span class="lnx-nw">Now</span>' : ''}<span class="lnx-tk"></span>`;
    const put = (el, x) => { const w = el.offsetWidth; el.style.left = Math.max(0, Math.min(xr - w, x - w / 2)) + 'px'; };
    const z = $('.lnx-z', ax);
    const nw = $('.lnx-nw:not(.lnx-z)', ax); if (nw){ put(nw, X(D.now)); [$('.lnx-a', ax), z].forEach(l => l.classList.toggle('lnx-hid', near(l, nw))); }
    if (at >= 0) show(at);
  }
  // two labels on the axis touch when their boxes come within 6px
  const near = (a, b) => { const p = a.offsetLeft, q = b.offsetLeft; return p < q + b.offsetWidth + 6 && q < p + a.offsetWidth + 6; };
  // a point's readout: the guide, a ring on each line, the card beside the guide on the side with room, and the point's chip
  function place(i){ const { X, Y } = geo(), x = X(i);
    [pm, pc].forEach(p => p.style.left = x + 'px');
    pm.style.top = Y(i <= D.now ? D.va[i] : D.vp[i]) + 'px'; pc.style.top = Y(D.vb[i]) + 'px'; }
  function show(i, say){
    if (!D) return; at = i; place(i);
    // up to now the reading is this period's own; after now it is the projection
    const { W, H, xr, X, Y } = geo(), x = X(i), ahead = i > D.now, has = ahead ? on.p : on.a, mv = ahead ? D.vp[i] : D.va[i], ml = ahead ? 'Projected' : D.a;
    root.classList.add('on'); guide.style.left = x + 'px';
    pm.classList.toggle('on', has && i !== D.now); pc.classList.toggle('on', on.b);
    $('.lnx-tt-h', tt).textContent = D.pts[i];
    const [ra, rb] = $$('.lnx-tt-r', tt); ra.hidden = !has; ra.classList.toggle('p', ahead);
    if (has){ $('span', ra).textContent = ml; $('b', ra).textContent = fmt(mv); }
    rb.hidden = !on.b; $('span', rb).textContent = D.b; $('b', rb).textContent = fmt(D.vb[i]);
    // beside the guide on the side with room; on a plot too narrow for either side, centred over the point and above it
    // (or under it when it sits high), so the card never covers the point it reads
    const w = tt.offsetWidth, h = tt.offsetHeight, gap = 12, py = Y(has ? mv : D.vb[i]), side = x + gap + w <= W ? x + gap : x - gap - w >= 0 ? x - gap - w : null;
    tt.style.left = (side ?? Math.max(0, Math.min(W - w, x - w / 2))) + 'px';
    tt.style.top = (side != null ? Math.max(0, Math.min(H - h, py - h / 2)) : py - gap - h >= -8 ? py - gap - h : py + gap) + 'px';
    const tk = $('.lnx-tk', ax); tk.textContent = D.ax[i]; const tw = tk.offsetWidth; tk.style.left = Math.max(0, Math.min(xr - tw, x - tw / 2)) + 'px';
    $$('span:not(.lnx-tk)', ax).forEach(l => l.classList.toggle('lnx-off', l.classList.contains('lnx-hid') || near(l, tk)));
    if (say) live.textContent = `${D.pts[i]}: ` + [has && `${ml} ${fmt(mv)}`, on.b && `${D.b} ${fmt(D.vb[i])}`].filter(Boolean).join(', ');
  }
  function hide(){ at = -1; root.classList.remove('on'); $$('span:not(.lnx-tk)', ax).forEach(l => l.classList.toggle('lnx-off', l.classList.contains('lnx-hid'))); }
  // a range or a project picked: the numbers change at once and the lines draw in again from the left
  let tok = 0;
  function load(){
    D = data(pj, rg); S = scale(Math.max(...D.va, ...D.vb, ...D.vp.filter(v => v != null)));
    const p = PJ[pj], mk = $('.lnx-mk', pk);
    mk.textContent = p[1]; mk.style.cssText = `--mk:var(--av-${p[2]});--mk-ink:var(--av-${p[2]}-ink)`; $('.lnx-pn', pk).textContent = p[0];
    pk.setAttribute('aria-label', 'Project: ' + p[0]);
    $$('.mi', pp).forEach((m, k) => m.setAttribute('aria-checked', k === pj));
    ch.setAttribute('aria-label', `Active editors on ${p[0]}, ${D.what}, the rest projected. The arrow keys read each ${D.each.toLowerCase()}`);
    tab.innerHTML = `<caption>Active editors on ${p[0]}, ${D.what}, the rest projected</caption><tr><th scope="col">${D.each}</th><th scope="col">${D.a}</th><th scope="col">Projected</th><th scope="col">${D.b}</th></tr>`
      + D.pts.map((t, i) => `<tr><th scope="row">${t}</th><td>${i <= D.now ? fmt(D.va[i]) : ''}</td><td>${i > D.now ? fmt(D.vp[i]) : ''}</td><td>${fmt(D.vb[i])}</td></tr>`).join('');
    $('span', keys[0]).textContent = D.a; $('span', keys[2]).textContent = D.b;
    if (at > D.pts.length - 1) at = D.now;
    draw();
  }
  function reveal(){
    const k = ++tok; shown = REDUCE ? 1 : 0; draw(); if (shown) return;
    tween(0, 1, 1100, t => { if (k !== tok) return; shown = t; if (!clip || !clip.isConnected) return; const { W, X } = geo(); clip.setAttribute('width', (W + 16) * t); mark.style.opacity = t * (W + 16) - 8 >= X(D.now) ? 1 : 0; }, t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
  }
  pp.innerHTML = PJ.map((p, k) => `<button class="mi" role="menuitemradio" aria-checked="${k === pj}" data-close data-k="${k}"><span class="lnx-mk" style="--mk:var(--av-${p[2]});--mk-ink:var(--av-${p[2]}-ink)" aria-hidden="true">${p[1]}</span><span>${p[0]}</span><span class="ck">${I('check','xs')}</span></button>`).join('');
  $$('.mi', pp).forEach(m => m.addEventListener('click', () => { const k = +m.dataset.k; if (k === pj) return; pj = k; load(); reveal(); }));
  seg($('.lnx-rg', r), v => { if (v === rg) return; rg = v; load(); reveal(); });
  keys.forEach(k => k.onclick = () => { const s = k.dataset.s; if (on[s] && !Object.keys(on).some(o => o !== s && on[o])) return; on[s] = !on[s];
    k.setAttribute('aria-pressed', on[s]); root.classList.toggle('lnx-no' + s, !on[s]); if (at >= 0) show(at); });
  // the pointer, a finger or the keyboard reads the nearest point
  const idx = e => { const b = ch.getBoundingClientRect(), { n, xr } = geo(); return Math.max(0, Math.min(n, Math.round((e.clientX - b.left) / xr * n))); };
  c.on(ch, 'pointermove', e => show(idx(e)));
  c.on(ch, 'pointerdown', e => show(idx(e)));
  c.on(ch, 'pointerleave', e => { if (e.pointerType !== 'touch' && !ch.matches(':focus-visible')) hide(); });
  c.on(ch, 'focus', () => { if (ch.matches(':focus-visible')) show(at < 0 ? D.now : at, true); });
  c.on(ch, 'blur', hide);
  c.on(ch, 'keydown', e => { const n = D.pts.length - 1, i = at < 0 ? D.now : at;
    const to = { ArrowLeft:i - 1, ArrowRight:i + 1, Home:0, End:n }[e.key];
    if (e.key === 'Escape' && at >= 0){ e.preventDefault(); hide(); return; }
    if (to == null) return; e.preventDefault(); show(Math.max(0, Math.min(n, to)), true); });
  const ro = new ResizeObserver(() => draw()); ro.observe(ch); c.offs.push(() => ro.disconnect());
  // the lines draw in once the chart has risen into view, so the draw is seen from its start
  shown = 0; load();
  c.later(260, reveal);
  // the demo reads a few points along today, switches to the week, then picks another project
  // a readout the demo left showing goes when the visitor takes over, unless they are reading the plot themselves
  c.taken(() => { if (!ch.matches(':hover,:focus-visible')) hide(); });
  c.story(async s => {
    // the demo's pointer goes to the point first, and only then does the readout move there
    const aim = $('.lnx-aim', r);
    const read = async i => { const { X, Y } = geo(); aim.style.left = X(i) + 'px'; aim.style.top = Y(i <= D.now ? D.va[i] : D.vp[i]) + 'px'; await s.point(aim, false); show(i); await s.beat(1.4); };
    await s.beat(4);
    // (the reading past Now is two points on, so on a phone its chip stays clear of the axis's last label)
    for (const i of [D.now - 6, D.now - 3, D.now, D.now + 2]) await read(i);
    hide(); s.away(); await s.beat(1);
    await s.tap($('.lnx-rg [data-v="w"]', r)); await s.beat(3);
    await read(D.now + 1); hide(); s.away(); await s.beat(1);
    await s.tap(pk); await s.beat(1.4);
    await s.tap($('.mi[data-k="1"]', pp)); await s.beat(3.5);
    await read(D.now); hide(); s.away(); await s.beat(1);
  });
});
/* ---------- Health score ---------- */
/* three accounts on Mon Nov 9. A factor's points add up to the score: contact 30, deals on time 25, win chance 25 and next
   step 20. Each factor has its status (ok, warn, bad), its figure and unit, a line for screen readers (say) and the lines its
   detail shows. The agent's suggestion has its button, what it says once done, and the factors it changes (after) */
const HSC = [
  { n:'Granite Peak Systems', seg:'Strategic, Americas', was:85,
    f:{
      contact:{ s:'ok', fig:'2d', unit:'ago', say:'last touch 2 days ago', pts:28, max:30,
        lines:['Last touch Nov 7, a pricing call with Dana Ruiz.', 'In touch every week for the last 6 weeks.'] },
      late:{ s:'ok', fig:'0', unit:'late', say:'no deal past its close date', pts:25, max:25,
        lines:['3 open deals, none past its close date.', 'Next to close: Platform renewal, Nov 24.'] },
      win:{ s:'ok', fig:'62%', unit:'', say:'62% across the open deals', pts:16, max:25,
        lines:['62% weighted across 3 open deals.', 'Up from 54% six weeks ago.'] },
      next:{ s:'ok', fig:'Thu', unit:'in 3 days', say:'pricing call on Thursday', pts:20, max:20,
        lines:['Pricing call, Thu Nov 12, 9am, with Dana Ruiz.'] }
    },
    sug:{ t:'The pricing call is on Thursday. Send Dana the updated quote before it.', b:'Draft email', ic:'mail',
      done:'Email to Dana drafted with the updated quote. It waits in your outbox for review.', tag:'Drafted' } },
  { n:'Fernway Travel', seg:'Mid-market, Asia Pacific', was:71,
    f:{
      contact:{ s:'warn', fig:'11d', unit:'ago', say:'quiet for 11 days', pts:18, max:30,
        lines:['Last touch Oct 29, an email to Sam Patel. No reply yet.', 'In touch in 5 of the last 6 weeks.'] },
      late:{ s:'ok', fig:'0', unit:'late', say:'no deal past its close date', pts:25, max:25,
        lines:['2 open deals, both before their close date.', 'Next to close: First contract, Dec 15.'] },
      win:{ s:'ok', fig:'61%', unit:'', say:'61% across the open deals', pts:15, max:25,
        lines:['61% weighted across 2 open deals.', 'Down from 66% six weeks ago.'] },
      next:{ s:'warn', fig:'None', unit:'booked', say:'no next step booked', pts:0, max:20,
        lines:['Nothing is booked with Fernway Travel.', 'Booking a meeting adds 20 points.'] }
    },
    sug:{ t:'Quiet for 11 days with nothing booked. Book a check-in with Sam this week.', b:'Book check-in', ic:'cal',
      done:'Check-in with Sam booked for Wed Nov 11, 10am. Health 58 to 78.', tag:'Booked',
      after:{ next:{ s:'ok', fig:'Wed', unit:'in 2 days', say:'check-in on Wednesday', pts:20,
        lines:['Check-in, Wed Nov 11, 10am, with Sam Patel.', 'Booked by the agent just now.'] } } } },
  { n:'Tidewell Energy', seg:'Enterprise, Asia Pacific', was:41,
    f:{
      contact:{ s:'bad', fig:'38d', unit:'ago', say:'quiet for 38 days', pts:0, max:30,
        lines:['Last touch Oct 2, a demo follow-up with Priya Shah.', 'In touch in 1 of the last 6 weeks.'] },
      late:{ s:'bad', fig:'1', unit:'late', say:'1 deal 6 days past its close date', pts:9, max:25,
        lines:['Renewal was due Nov 3 and is still open, 6 days late.', '1 of 2 open deals is past its close date.'] },
      win:{ s:'warn', fig:'33%', unit:'', say:'33% across the open deals', pts:8, max:25,
        lines:['33% weighted across 2 open deals.', 'Down from 52% six weeks ago.'] },
      next:{ s:'bad', fig:'6d', unit:'overdue', say:'next step overdue since Nov 3', pts:0, max:20,
        lines:['Renewal call, due Tue Nov 3. Not held or moved.'] }
    },
    sug:{ t:'38 days quiet and the renewal is 6 days late. Call Priya to reset the date.', b:'Book call', ic:'cal',
      done:'Call with Priya booked for Tue Nov 10, 9am. Health 17 to 37, still at risk.', tag:'Booked',
      after:{ next:{ s:'ok', fig:'Tue', unit:'tomorrow', say:'renewal call tomorrow', pts:20,
        lines:['Renewal call, Tue Nov 10, 9am, with Priya Shah.', 'Booked by the agent just now, in place of the overdue step.'] } } } }
];
DM.def('health-score', (r, c) => {
  r.innerHTML = r.innerHTML.replace('{spark}', I('spark', 's'));
  // each account keeps what the agent did for it, so switching away and back shows the booking still there
  const AC = JSON.parse(JSON.stringify(HSC));
  const K = ['contact', 'late', 'win', 'next'], L = { contact:'Contact', late:'On time', win:'Win chance', next:'Next step' };
  const SW = { ok:'On track', warn:'Watch', bad:'At risk' }, VD = { ok:'Healthy', warn:'Watch', bad:'At risk' }, C = 2 * Math.PI * 18;
  const id = 'hsc' + Math.random().toString(36).slice(2, 7);
  let A = AC[1];
  const score = () => K.reduce((t, k) => t + A.f[k].pts, 0);
  const band = v => v >= 70 ? 'ok' : v >= 50 ? 'warn' : 'bad';
  const delta = v => (v - A.was >= 0 ? '+' : '−') + Math.abs(v - A.was) + ' in 30 days';
  const onTrack = () => { const n = K.filter(k => A.f[k].s === 'ok').length; return n === K.length ? `all ${n} on track` : `${n} of ${K.length} on track`; };
  // the weakest factor that is off track: the lowest share of its points, the first one on a tie. None when all are on track
  const weakest = () => K.filter(k => A.f[k].s !== 'ok').sort((a, b) => A.f[a].pts / A.f[a].max - A.f[b].pts / A.f[b].max || K.indexOf(a) - K.indexOf(b))[0];
  // a row and, right under it, the detail it opens
  const row = (k, i) => `<button type="button" class="hsc-t" data-k="${k}" aria-expanded="false" aria-controls="${id}-d${i}">
      <span class="hsc-k"><i class="hsc-dot"></i><span class="hsc-n">${L[k]}</span><span class="tag hsc-wk" aria-hidden="true">Weakest</span></span>
      <span class="hsc-v"><b class="num"></b><span></span></span>${I('chev-d', 'xs hsc-cv')}</button>
    <div class="fold shut hsc-d" id="${id}-d${i}" role="region" aria-label="${L[k]} details"><div><div class="hsc-dc"></div></div></div>`;
  const root = $('.hsc', r), list = $('.hsc-l', root);
  // Studio's one hover: a highlight that glides from factor to factor (hoverGlide)
  c.offs.push(hoverGlide(list, '.hsc-t'));
  list.innerHTML = K.map(row).join('');
  const ring = $('.hsc-ring', root), fl = $('.fl', ring), num = $('b', ring), an = $('.hsc-ac b', root), as = $('.hsc-ac span', root);
  const vd = $('.hsc-vd', root), sub = $('.hsc-sub', root), dl = $('.hsc-dl', root), sr = $('.hsc-sr', root);
  const rows = $$('.hsc-t', root), regs = $$('.hsc-d', root), sug = $('.hsc-s', root), st = $('.hsc-st', sug);

  // ---- paint: the header, the rows and an open detail follow the factors. After the first time everything that changes
  // crossfades, the ring sweeps and the score counts to its new value
  let shown = 0, run = 0, open = null;
  function paint(first){
    const v = score(), b = band(v), w = weakest();
    root.dataset.v = b;
    ring.setAttribute('aria-label', `Health ${v} of 100, ${VD[b].toLowerCase()}, ${v - A.was >= 0 ? 'up' : 'down'} ${Math.abs(v - A.was)} in 30 days`);
    const sweep = () => { fl.style.strokeDashoffset = (C * (1 - v / 100)).toFixed(2); const t = ++run; tween(shown, v, 900, n => { if (t !== run) return; shown = n; num.textContent = Math.round(n); }); };
    first ? c.later(140, sweep) : sweep();
    const words = [VD[b], `Account health, ${onTrack()}`, delta(v)];
    [vd, sub, dl].forEach((el, i) => first ? el.textContent = words[i] : swap(el, words[i]));
    rows.forEach(t => {
      const k = t.dataset.k, f = A.f[k], fig = $('.hsc-v b', t), unit = $('.hsc-v span', t);
      t.dataset.s = f.s; t.toggleAttribute('data-weak', k === w);
      t.setAttribute('aria-label', `${L[k]}: ${f.say}. ${SW[f.s]}${k === w ? ', the weakest factor' : ''}`);
      if (first){ fig.textContent = f.fig; unit.textContent = f.unit; }
      else { swap(fig, f.fig); swap(unit, f.unit); }
    });
  }

  // ---- a row opens its detail right under it; one at a time
  function fill(k, how){
    const f = A.f[k], dc = $('.hsc-dc', regs[K.indexOf(k)]);
    dc.innerHTML = f.lines.map(l => `<p class="hsc-dp">${l}</p>`).join('') + `<p class="hsc-pt num"><span>${f.pts} of ${f.max} points</span><i></i><span>${SW[f.s]}</span></p>`;
    if (how === 'enter') enter(dc);
    else if (how === 'fade' && !REDUCE) dc.animate([{ opacity:0 }, { opacity:1 }], { duration:260, easing:'ease-out' });
  }
  function toggle(k){
    open = open === k ? null : k;
    if (open) fill(open, 'enter');
    regs.forEach((reg, j) => reg.classList.toggle('shut', K[j] !== open));
    rows.forEach(t => t.setAttribute('aria-expanded', String(t.dataset.k === open)));
  }
  rows.forEach(t => t.onclick = () => toggle(t.dataset.k));

  // ---- the agent's suggestion: its button works, shows it is busy, says what it did, and the factors it changes update.
  // The work belongs to the account it was pressed for, even if another account is showing by the time it lands
  const draw = (go, acct) => {
    if (!acct.busy){ go.disabled = false; go.removeAttribute('aria-busy'); go.style.width = ''; go.innerHTML = I(acct.sug.ic, 'xs') + acct.sug.b; return; }
    if (go.offsetWidth) go.style.width = go.offsetWidth + 'px';
    go.disabled = true; go.setAttribute('aria-busy', 'true'); go.innerHTML = '<span class="spin" aria-hidden="true"></span><span class="hsc-sr">Working</span>';
  };
  function control(){
    if (A.done) return html(`<span class="tag ok hsc-done" tabindex="-1">${I('check', 'xs')}${A.sug.tag}</span>`);
    const go = html('<button type="button" class="pill primary sm hsc-go"></button>'), acct = A;
    draw(go, acct); go.onclick = () => act(acct, go);
    return go;
  }
  function act(acct, go){
    if (acct.busy || acct.done) return;
    const had = document.activeElement === go;
    acct.busy = true; draw(go, acct);
    c.run(async () => {
      await c.wait(900);
      acct.busy = false; acct.done = true;
      const after = acct.sug.after || {};
      Object.keys(after).forEach(k => Object.assign(acct.f[k], after[k]));
      if (acct !== A) return;
      const n = control(); $('.hsc-go,.hsc-done', sug).replaceWith(n); enter(n); if (had) n.focus();
      swap(st, acct.sug.done);
      paint(false); if (open) fill(open, null);
      sr.textContent = acct.sug.done;
    });
  }

  // ---- an account: its name, its factors and its suggestion. Switching crossfades what changes, and an open row stays
  // open on the same factor of the new account
  function show(i, first){
    A = AC[i];
    const words = [A.n, A.seg, A.done ? A.sug.done : A.sug.t];
    [an, as, st].forEach((el, j) => first ? el.textContent = words[j] : swap(el, words[j]));
    const n = control(); $('.hsc-go,.hsc-done', sug).replaceWith(n); if (!first) enter(n);
    paint(first);
    if (open) fill(open, 'fade');
    if (!first) sr.textContent = `${A.n}, health ${score()} of 100, ${VD[band(score())].toLowerCase()}`;
  }
  const sg = $('.demo .seg2', r);
  seg(sg, v => show(+v));
  show(1, true);
  // the agent's line eases to a new line count when it changes (an account switch, the agent's work landing), so the card grows
  // and shrinks smoothly, centred in its stage
  const say = $('.hsc-say', sug);
  Promise.resolve().then(() => Promise.all(root.getAnimations().map(a => a.finished.catch(() => {})))).then(() => { if (!c.dead && say.isConnected) c.offs.push(grow(say)); });

  // the preview's story, once: Watch is showing, the person books the check-in the agent suggests and Next step turns green,
  // then they switch to the account at risk. After that it stays as it is, for the visitor
  c.story(async s => {
    await s.beat(5);
    await s.tap($('.hsc-go', sug)); s.away();
    await s.until(() => AC[1].done); await s.beat(5);
    await s.tap($$('button', sg)[2]); s.away();
    // played once: ending the story here, rather than returning, skips the core's replay loop
    throw 'stop';
  });
});
/* ---------- Stat cards ---------- */
DM.def('stat-cards', (r, c) => {
  // icon, label, [value, change %] for each period, unit, the sparkline's shape, and whether lower is better: spend falling is
  // good news, so its chip is green when it falls and red when it rises
  const S = [
    ['spark','Agent runs',[[412,12],[1730,18],[4980,22]],'',[3,4,4,5,6,5,7,8]],
    ['users','Active editors',[[318,4],[1130,9],[1620,31]],'',[5,5,6,6,6,7,7,8]],
    ['clock','Hours saved',[[96,15],[402,21],[1180,26]],'h',[2,3,3,4,5,6,6,8]],
    ['coins','Agent spend',[[84,-6],[341,-3],[960,8]],'$',[6,5,6,5,4,4,4,3],true]
  ];
  const CMP = ['vs previous 7 days','vs previous 30 days','vs last quarter'];
  const grid = $('.scx-grid', r), uid = Math.random().toString(36).slice(2, 7); let per = 1;
  // each sparkline is its line and, under it, the area down to the axis, which Studio fills with the line's colour fading to nothing
  grid.innerHTML = S.map((s, i) => `<div class="scx-c panel"><span class="scx-k"><span class="ic">${I(s[0],'xs')}</span>${s[1]}</span><div class="scx-v"><b class="num">0</b><span class="scx-d num"></span><span class="scx-sr"></span></div><div class="scx-sp"><svg viewBox="0 0 100 30" preserveAspectRatio="none" style="color:var(--c${i + 1})"><defs><linearGradient id="scx-${uid}-${i}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="currentColor" stop-opacity=".22"/><stop offset="1" stop-color="currentColor" stop-opacity="0"/></linearGradient></defs><path class="ar" style="fill:url(#scx-${uid}-${i})" d="M0 30 L100 30 Z"/><path class="ln" stroke="var(--c${i + 1})" d="M0 30 L100 30"/></svg></div></div>`).join('');
  const cards = $$('.scx-c', grid), cur = S.map(() => 0);
  const fmt = (s, v) => s[3] === '$' ? '$' + Math.round(v).toLocaleString('en-US') : Math.round(v).toLocaleString('en-US') + s[3];
  function draw(p){
    per = p; cards.forEach((el, i) => { const s = S[i], [val, ch] = s[2][p];
      tween(cur[i], val, 900, v => { cur[i] = v; $('b', el).textContent = fmt(s, v); });
      // the chip: green when the change is good news, red when it isn't, with a true minus sign; pointing at it says what it
      // is measured against, and screen readers hear it after the number
      const good = s[5] ? ch <= 0 : ch >= 0, txt = (ch > 0 ? '+' : ch < 0 ? '\u2212' : '') + Math.abs(ch) + '%';
      const d = $('.scx-d', el); d.className = 'tag scx-d num ' + (good ? 'ok' : 'bad') + (ch >= 0 ? ' up' : ' dn'); swap(d, txt); d.dataset.tip = CMP[p];
      $('.scx-sr', el).textContent = CMP[p];
      const pts = s[4].map((y, k) => { const yy = y + Math.sin(k * 1.7 + p * 2) * (p ? 1 : .5); return `${k === 0 ? 'M' : 'L'}${(k / 7 * 100).toFixed(1)} ${(29 - yy * 3.2).toFixed(1)}`; }).join(' ');
      $('path.ln', el).setAttribute('d', pts); $('path.ar', el).setAttribute('d', pts + ' L100 30 L0 30 Z'); });
  }
  seg($('.scx-sg', r), v => draw(+v));
  stagger(cards, 70);
  c.later(240, () => draw(1));
  if (!REDUCE) cards.forEach((el, i) => $('.scx-sp svg', el).animate([{ clipPath:'inset(-4px 100% -4px 0)' }, { clipPath:'inset(-4px 0% -4px 0)' }], { duration:1000, delay:300 + i * 70, easing:'cubic-bezier(.45,0,.2,1)', fill:'backwards' }));
});