// Generated from designme.dev by scripts/sync.mjs. Edit the site, then sync.
import { $, $$, DM, I, ctl, enter, grow, hideTip, hoverGlide, html, iconSwap, showTip, stagger, swap, tipFor } from '../core/core.js';
DM.def('plan-review', (r, c) => {
  r.innerHTML = r.innerHTML.replace('{plus}', I('plus','xs'));
  // each step, and the line it reports when it's done
  const S = [
    ['Read the pricing frames and the brand tokens', '6 frames and 42 tokens read'],
    ['Compare against the three competitor pages', '3 pages compared'],
    ['Simplify the plan cards to one CTA each', 'Plan cards now have one CTA each'],
    ['Move the FAQ below the comparison table', 'FAQ now sits under the table'],
    ['Write a summary of every change', 'Summary added to Pricing v4']
  ];
  const list = $('.plx-list', r), st = $('.plx-st', r), tm = $('.plx-tm', r), go = $('.plx-go', r), f = $('.plx-f', r);
  if (!r.closest('.ahx')) c.offs.push(hoverGlide(list, '.plx-s'));
  const row = (t, i) => `<li class="plx-s"><span class="n">${i + 1}</span><span class="b"><span class="t" contenteditable="true" spellcheck="false" role="textbox" aria-label="Step ${i + 1}">${t[0]}</span><span class="d"><span></span></span></span><button class="ib plx-x mx-press" aria-label="Skip step" data-tip="Skip step">${I('x','xs')}</button></li>`;
  list.innerHTML = S.map(row).join(''); stagger($$('.plx-s', list), 60, 100);
  // the steps are numbered in order, skipped ones left out; while the plan runs, a step that has started keeps its spinner or tick
  let running = false;
  const count = () => { const on = $$('.plx-s:not(.off)', list); on.forEach((s, i) => { if (!s.matches('.run,.retry,.done')) $('.n', s).textContent = i + 1; }); $$('.plx-s.off .n', list).forEach(n => n.textContent = '–');
    const left = on.filter(s => !s.classList.contains('done')).length; swap(st, 'About ' + Math.max(1, Math.round(left * .8)) + (running ? ' min left' : ' min')); };
  function bind(s, done){
    const t = $('.t', s), orig = t.textContent; s._done = done || 'Done';
    t.onkeydown = e => { if (e.key === 'Enter'){ e.preventDefault(); t.blur(); } };
    t.onblur = () => { const ed = t.textContent.trim() !== orig; s.classList.toggle('edited', ed); if (ed) s._done = 'Done as you wrote it'; };
    $('.plx-x', s).onclick = () => { if ($('.plx-x', s).disabled) return; const off = s.classList.toggle('off'); $('.plx-x', s).dataset.tip = off ? 'Include step' : 'Skip step'; $('.plx-x', s).setAttribute('aria-label', off ? 'Include step' : 'Skip step'); const xb = $('.plx-x', s); iconSwap(xb, () => { xb.innerHTML = I(off ? 'undo' : 'x', 'xs'); }, { inner:true }); if (tipFor === xb) showTip(xb); count(); };
  }
  $$('.plx-s', list).forEach((s, i) => { bind(s, S[i][1]); s._i = i; });
  // the frames each step changes, for See changes: the plan cards (one frame per plan) and the FAQ
  const FRAMES = { 2:['Starter card', 'Pro card', 'Team card'], 3:['FAQ'] };
  // the panel grows with the plan (owner, 17 Nov): no room kept for the final state, the height eases open as done lines
  // and notes arrive, and the panel stays centred in its stage as it grows
  const root = $('.plx', r);
  c.offs.push(grow(root));
  $('.plx-add', r).onclick = () => { const s = html(row(['New step'], $$('.plx-s', list).length)); list.appendChild(s); enter(s); bind(s); count(); const t = $('.t', s); t.focus({ preventScroll:true }); document.getSelection().selectAllChildren(t); };
  $('.plx-chg', r).onclick = () => { swap($('.plx-n', r), 'Tell the agent what to change in chat'); };
  const clock = ms => { const s = Math.floor(ms / 1000); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
  const note = (s, text, tone) => { const d = $('.d', s); d.className = 'd on' + (tone ? ' ' + tone : ''); swap(d.firstElementChild, text); };
  // the person's turn (editing and approving the plan) holds under a resting mouse, so it never moves what they are about to
  // click; once approved, the agent's run keeps working under it, as an agent at work does (DM.PLAYS): its waits go through a
  // controller of its own, which nothing holds, and stop with the demo
  const agent = ctl(); c.offs.push(() => agent.stop());
  go.onclick = () => c.run(async () => {
    $$('.t', list).forEach(t => { t.contentEditable = 'false'; t.removeAttribute('role'); }); $('.plx-add', r).hidden = true;
    // the approved plan is fixed, but a step the agent hasn't reached can still be skipped or put back; a step's skip button
    // goes (keeping its space) once the agent reaches it, and every one goes once the run is over
    const lock = s => { const b = $('.plx-x', s); if (b.contains(document.activeElement)) b.blur(); if (tipFor === b) hideTip(true); b.disabled = true; b.style.visibility = 'hidden'; };
    running = true;
    // the status line says it is running and how long is left; the foot keeps only Stop (no line repeating the head)
    f.innerHTML = `<span class="muted plx-n"></span><button class="pill ghost sm plx-stop mx-press">${I('stop','xs')}Stop</button>`; stagger([...f.children], 50);
    let stop = false; $('.plx-stop', f).onclick = () => stop = true;
    $('.plx-mk', r).classList.add('on');
    const t0 = performance.now(), tick = agent.every(250, () => tm.textContent = clock(performance.now() - t0)); tm.textContent = '0:00'; enter(tm);
    const all = $$('.plx-s', list), n = s => $('.n', s), txt = s => $('.t', s), ran = [];
    try {
      for (const s of all){
        if (stop) break; if (s.classList.contains('off')){ lock(s); continue; }
        lock(s); ran.push(s);
        s.classList.add('run'); txt(s).classList.add('shim'); n(s).innerHTML = '<span class="spin"></span>'; st.classList.add('shim'); count(); await agent.wait(900);
        // the second step hits a rate limit: the agent waits it out, counting down, and tries again
        if (s === $$('.plx-s', list)[1] && !stop){
          s.classList.replace('run', 'retry'); txt(s).classList.remove('shim'); iconSwap(n(s), () => { n(s).innerHTML = I('clock','xs'); }, { inner:true });
          for (let k = 3; k > 0 && !stop; k--){ note(s, `Rate limited by the browser tool. Retrying in ${k}s`, 'warn'); await agent.wait(1000); }
          if (stop) break;
          s.classList.replace('retry', 'run'); txt(s).classList.add('shim'); iconSwap(n(s), () => { n(s).innerHTML = '<span class="spin"></span>'; }, { inner:true }); note(s, 'Retrying'); $('.d>span', s).classList.add('shim'); await agent.wait(700);
          s._done += ', after 1 retry';
        }
        s.classList.remove('run'); txt(s).classList.remove('shim'); $('.d>span', s).classList.remove('shim'); s.classList.add('done'); iconSwap(n(s), () => { n(s).innerHTML = I('check','xs'); }, { inner:true }); note(s, s._done);
      }
    } finally { clearInterval(tick); }
    $('.plx-mk', r).classList.remove('on'); running = false; all.forEach(lock);
    $$('.plx-s.run,.plx-s.retry', list).forEach(s => { s.classList.remove('run', 'retry'); txt(s).classList.remove('shim'); $('.d>span', s).classList.remove('shim'); n(s).textContent = '–'; note(s, 'Not started'); });
    // what the run changed: the frames of every step it finished, each with the step that changed it
    // (a step is named by its row in the list, which a finished plan shows as ticks, skipped rows included)
    const changed = ran.filter(s => s.classList.contains('done')).flatMap(s => (FRAMES[s._i] || []).map(fr => [fr, s._i + 1]));
    // a finished plan has no elapsed clock (owner, 18 Nov): the status line says how long it took
    // See changes is the white outlined secondary (owner, 23 Nov); inside Agent harness (Phase II) it keeps its grey one for now
    tm.textContent = ''; st.classList.remove('shim');
    const nf = changed.length, frames = nf ? nf + (nf === 1 ? ' frame' : ' frames') + ' updated' : 'No frames changed';
    swap(st, stop ? 'Stopped, progress kept' + (nf ? '. ' + frames : '') : 'Done in ' + clock(performance.now() - t0) + '. ' + frames);
    f.innerHTML = '<span class="muted plx-n"></span>';
    if (!nf) return;
    // See changes opens the frames the run changed under the steps, and Hide changes shuts them
    const cf = html(`<div class="fold shut plx-cf" inert><div><div class="plx-cw"><ul class="plx-cg mx-rows" aria-label="Changed frames">${changed.map(([fr, no]) => `<li><span class="n" aria-hidden="true">${I('hash','xs')}</span><span class="t">${fr}</span><span class="s">Step ${no}</span></li>`).join('')}</ul></div></div></div>`);
    f.before(cf);
    const cb = html(`<button class="pill ${r.closest('.ahx') ? 'soft' : 'line mx-press'} sm plx-see" aria-expanded="false">${I('eye','xs')}<span class="mx-w">See changes</span></button>`);
    f.appendChild(cb); enter(cb);
    cb.onclick = () => { const open = cf.classList.contains('shut'); cf.classList.toggle('shut', !open); cf.inert = !open; cb.setAttribute('aria-expanded', open);
      $('.plx-cg', cf).classList.toggle('mx-play', open); swap($('.mx-w', cb), open ? 'Hide changes' : 'See changes'); };
  });
  // the preview's story: rewrite a step, approve, and watch the agent work through a rate limit to the end
  c.story(async s => {
    await s.beat(3);
    const step = $$('.plx-s', list)[2], t = $('.t', step);
    // the demo types into the step without taking the focus: a caret would make the page follow it
    await s.tap(t); await s.beat(1);
    for (const ch of ' each'){ t.textContent = t.textContent.slice(0, -1); await s.beat(.12); }
    for (const ch of ', annual price first'){ t.textContent += ch; await s.beat(.09); }
    await s.beat(1); t.onblur(); await s.beat(2);
    await s.tap(go); s.away();
    await s.until(() => $('.plx-f .pill:is(.line,.soft)', r));
  });
});
