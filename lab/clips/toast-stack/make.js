/* "Toast stack clip": the square 1080x1080 short clip of Toast stack (owner, 1 Dec: 3–4 s clips of the strongest components,
   in Soft light and Soft dark). The real install (r/core.json, r/toast-stack.json) plays live with its own data and story.
   Run: node lab/clips/toast-stack/make.js   (writes index.html beside this script; edit this, not that) */
const build = require('./kit.js');
const swapIn = (src, from, to, what) => { const out = src.replace(from, to); if (out === src) throw new Error('patch missed: ' + what); return out; };
const E = process.env;
build(__dirname, {
  id:'toast-stack', title:'Toast stack', main:'.tsk', w:+(E.CW || 440), B:+(E.B || 1.9),
  // the clip: story 7.3 s (the stack fanned out, the pointer reaching Fix) for 4 s: Fix pressed, the failed tests become their
  // fix and then 42 passed in place, the slides job turns into "12 slides ready", and the synced frames are swiped away; a
  // 0.3 s blur back to the start. No push: the whole stack is at work
  S0:+(E.S0 || 7.3), L:+(E.L || 4), BLUR:+(E.BLUR || .3), PUSH:E.PUSH ? JSON.parse(E.PUSH) : null,
  focus:[],
  // the demo's pointer is drawn over the cards: in the component the cards (z-index 95-100) cover it (z-index 30), so its
  // press on Fix and its swipe can't be seen (a finding for the component, left as it is there)
  css:'.sc-c .hand{z-index:200}',
  // the core's demo pointer reads where its target is on screen and moves in the stage's own pixels; on the site the stage is
  // drawn at 1x, here it is scaled, so (in this page's copy of the core only) the distances are read back to the stage's
  core:s => swapIn(s, "const h = hand.parentElement.getBoundingClientRect(), b = el.getBoundingClientRect();\n        const x = b.left - h.left + Math.min(b.width * .62, b.width - 10), y = b.top - h.top + b.height * .58;",
    "const h = hand.parentElement.getBoundingClientRect(), b0 = el.getBoundingClientRect(), k = h.width / hand.parentElement.offsetWidth || 1;\n        const b = { left:(b0.left - h.left) / k, top:(b0.top - h.top) / k, width:b0.width / k, height:b0.height / k };\n        const x = b.left + Math.min(b.width * .62, b.width - 10), y = b.top + b.height * .58;", 'pointer at scale'),
  js:s => {
    if (E.FIX !== '0'){
      // the fix works for 0.8 s rather than 1.7 s, its test count ticks every 140 ms rather than 200 ms, and the swipe follows
      // the passed tests a beat sooner
      s = swapIn(s, "say:'Fixing 2 tests' }); await wait(1700);", "say:'Fixing 2 tests' }); await wait(800);", 'fix wait');
      s = swapIn(s, "onStop:stop, say:false }); await wait(200);", "onStop:stop, say:false }); await wait(140);", 'count tick');
      s = swapIn(s, "await s.until(() => P.d.status === 'success');\n    await s.beat(2);", "await s.until(() => P.d.status === 'success');\n    await s.beat(1);", 'swipe beat');
    }
    return s;
  },
  note:'The real install plays live with its own data and story, re-timed (the fix 0.9 s and its count 0.4 s shorter, the swipe a beat sooner); the demo pointer is drawn above the cards; a 0.3 s blur back to frame 0; no camera move.'
});
