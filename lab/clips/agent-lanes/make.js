/* "Agent lanes clip": the square 1080x1080 short clip of Agent lanes (owner, 1 Dec: 3–4 s clips of the strongest components,
   in Soft light and Soft dark). The real install (r/core.json, r/agent-lanes.json) plays live with its own data and story.
   Run: node lab/clips/agent-lanes/make.js   (writes index.html beside this script; edit this, not that) */
const build = require('./kit.js');
const swapIn = (src, from, to, what) => { const out = src.replace(from, to); if (out === src) throw new Error('patch missed: ' + what); return out; };
const E = process.env;
build(__dirname, {
  id:'agent-lanes', title:'Agent lanes', main:'.aln', w:+(E.CW || 440), B:+(E.B || 1.7),
  // the clip: story 4.6 s (the Researcher's last step, two thirds drawn) for 3.8 s, to the Designer at work; a 0.3 s blur
  // back to the start
  S0:+(E.S0 || 4.6), L:+(E.L || 3.8), BLUR:+(E.BLUR || .3),
  // one 1.3x push on the hand-off (its line, the relay line drawing and the Designer's badge ringing), 0.6 s each way; the
  // held framing from this page's measure pass (aim.py): the card's extent through the push (x 166-914, y 306.3-773.8)
  // kept 48px inside the frame, the hand-off halfway to the card's centre
  PUSH:E.PUSH ? JSON.parse(E.PUSH) : { z:1.3, in:.4, hold:1.0, out:2.3, end:2.9, box:{ x:124.615, y:137.381, w:830.769 } },
  focus:['.aln-hf .aln-hand', '.aln-pk'],
  // the hand-off holds its line 0.5 s less and the Designer sets off 0.25 s sooner, so the clip's 3.8 s hold the Researcher's
  // last step, the hand-off and the Designer starting
  js:s => {
    s = swapIn(s, "await c.wait(1300); h.classList.add('shut')", "await c.wait(800); h.classList.add('shut')", 'hand-off hold');
    s = swapIn(s, "await c.wait(REDUCE ? 0 : 700); h.remove();", "await c.wait(REDUCE ? 0 : 450); h.remove();", 'hand-off close');
    return s;
  },
  note:'The real install plays live with its own data and story, its hand-off re-timed (0.75 s shorter); one 1.3x push on the hand-off, drawn here as a preview (the capture applies it from SC.boxAt); a 0.3 s blur back to frame 0.'
});
