/* "Segmented control clip": a 3.6 s square loop of Segmented control for socials (owner, 1 Dec: short clips of the strongest
   components, in Soft light and Soft dark, "Two video formats": the component steady and centred on a plain background).
   The page plays the real installed Segmented control (r/core.json and r/segmented-control.json) live, with its own October.
   OUTSIDE (lab only): the preview's story (calendar, list, calendar, 2.5 s apart) goes; in its place the clip's person, the
   lab's arrow turning into the hand, presses List and then Calendar 1.34 s apart, each a real click with its pointerdown
   first, and glides back to where it rested.
   The loop: the knob slides to List, the view crossfades and the month's rows step in as the panel eases shorter; the knob
   slides back, the days step in and the panel grows again. The component comes back to frame 0 on its own, so there is no
   blur. No camera push: the clip is busy enough.
   Run: node lab/clips/segmented-control/make.js   (writes index.html beside this script with shell.js; edit these, not that) */
const { build, part, swapIn } = require('./shell.js');
const ID = 'segmented-control';
let js = part(ID, '.js');
js = swapIn(js, /  \/\/ the preview's story, on a calm loop[\s\S]*?\n  \}\);\n/, '', 'story');
const LIST = '.sgc-seg [data-v="list"]', CAL = '.sgc-seg [data-v="cal"]';
build({ dir:__dirname, ID, NAME:'Segmented control', js, PRE:.4, L:3.6, SEAM:null, B:2.3, WIDTH:400,
  SIG:`card => { const q = s => card.querySelector(s); return q('.sgc').dataset.v + ' | ' + q(${JSON.stringify(LIST)}).getAttribute('aria-selected') + ' | ' + card.querySelectorAll('.sgc-in').length; }`,
  // the pointer rests just off the card's right edge, below the switch
  HOME:{ to:CAL, dx:58, dy:34 },
  ACTS:[
    { t:.3, d:.45, to:LIST, press:.88 },     // List: the knob slides, the rows step in
    { t:1.75, d:.35, to:CAL, press:2.22 },   // Calendar: the knob slides back, the days step in
    { t:2.9, d:.55, home:1 }                 // back to where it rested
  ] });
