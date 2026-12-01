/* "Live answer clip": the square 1080x1080 short clip of Live answer (owner, 1 Dec: 3–4 s clips of the strongest components,
   in Soft light and Soft dark). The real install (r/core.json, r/live-answer.json) plays live with its own data and story.
   Run: node lab/clips/live-answer/make.js   (writes index.html beside this script; edit this, not that) */
const build = require('./kit.js');
const swapIn = (src, from, to, what) => { const out = src.replace(from, to); if (out === src) throw new Error('patch missed: ' + what); return out; };
const E = process.env;
build(__dirname, {
  id:'live-answer', title:'Live answer', main:'.lva', w:+(E.CW || 440), B:+(E.B || 2.1),
  // the clip: story 0.3 s (the question, and Thinking as it settles) for 4 s, through the answer streaming in with its
  // citations to its sources row and follow-ups; a 0.3 s blur back to the start. No push: the words fill the whole width
  S0:+(E.S0 || .3), L:+(E.L || 4), BLUR:+(E.BLUR || .3), PUSH:E.PUSH ? JSON.parse(E.PUSH) : null,
  focus:['.lva-p'],
  // the question's bubble is filled with --dm-hover, which in Soft light is the clip's light grey (#ebebeb) itself, so in light
  // the answer sits on the light theme's own page colour (#f7f7f7), as it does in the library, and the bubble reads
  pageBg:true,
  js:s => {
    // the words arrive on a fixed rhythm (the same spread of 55–100 ms, but the same in every copy, so the loop's way back
    // meets frame 0 exactly), sped up by TOK
    s = swapIn(s, "await c.wait(55 + Math.random() * 45);", "await c.wait(Math.round((55 + ((++laK * .618034) % 1) * 45) * " + (E.TOK || .65) + "));", 'word rhythm');
    s = swapIn(s, "DM.def('live-answer', (r, c) => {", "DM.def('live-answer', (r, c) => {\n  let laK = 0;", 'rhythm seed');
    // Thinking lasts 0.8 s rather than 1.3 s
    s = swapIn(s, "await c.wait(1300);", "await c.wait(" + (E.THINK || 800) + ");", 'thinking');
    return s;
  },
  note:'The real install plays live with its own data and story, re-timed: Thinking 0.8 s, the words a third faster on a fixed rhythm; a 0.3 s blur back to frame 0; no camera move; the light theme’s page colour behind it, so the question’s bubble (the grey) reads.'
});
