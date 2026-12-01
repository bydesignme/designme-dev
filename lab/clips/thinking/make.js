/* "Thinking clip": a 3.75 s square loop of Thinking for socials (owner, 1 Dec: short clips of the strongest components, in
   Soft light and Soft dark, "Two video formats": the component steady and centred on a plain background).
   The page plays the real installed Thinking (r/core.json and r/thinking.json) live, with its own data. OUTSIDE (lab only):
   its demo story is re-timed to fit the clip: the five steps stream 0.5 s apart instead of 1.1-1.4 s, Measure the plan cards
   finishes without its 2.9 s retry, and the trace folds 0.45 s after the header says what the work came to (2.5 s in the
   component). The preview's pointer story goes: no pointer, an agent at work.
   The loop: the steps stream in with their shimmer and tick off, the header turns into "3 cards to fix, 2 changes planned"
   and folds the trace away; then a 0.3 s blur back to frame 0. No camera push: the clip is busy enough.
   Run: node lab/clips/thinking/make.js   (writes index.html beside this script with shell.js; edit these, not that) */
const { build, part, swapIn } = require('./shell.js');
const ID = 'thinking', PRE = .4;
let js = part(ID, '.js');
js = swapIn(js, /  \/\/ the preview's story: once it has folded[\s\S]*?\n  \}\);\n/, '', 'story');
js = swapIn(js, /  const S = \[[\s\S]*?\n  \];/, `  const S = [
    ['Open Pricing v4 in Figma', '6 frames', 500],
    ['Read the spacing tokens', 'tokens.css, 9 spacing values', 500],
    ['Measure the plan cards', 'Off the 8px grid', 500, { tip:'Pro has an 18px gap, Team 22px and Enterprise 13px' }],
    ['Check text contrast', 'All 14 text pairs pass AA', 500],
    ['Plan the fix', 'About 3 minutes of work', 500]
  ];`, 'steps');
// (the first step comes 0.15 s into the clip; the component sits at its start for the PRE before frame 0)
js = swapIn(js, '    await c.wait(600);\n    for', `    await c.wait(${Math.round(PRE * 1000 + 150)});\n    for`, 'first wait');
js = swapIn(js, 'await c.wait(2500); setOpen(false);', 'await c.wait(450); setOpen(false);', 'fold wait');
build({ dir:__dirname, ID, NAME:'Thinking', js, PRE, L:3.75, SEAM:{ t0:3.45, t1:3.75 }, B:2.2, WIDTH:420,
  // what the capture log records each frame: the header's words and each step's state
  SIG:`card => { const q = s => card.querySelector(s); return q('.tk-title').textContent + ' ' + q('.tk-time').textContent + ' open:' + q('.tk').dataset.open + ' | ' + [...card.querySelectorAll('.tk-st')].map(li => li.className.replace('tk-st ', '')).join(','); }`,
  ACTS:[] });
