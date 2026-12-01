/* "Command palette clip": a 3.75 s square loop of Command palette for socials (owner, 1 Dec: short clips of the strongest
   components, in Soft light and Soft dark, "Two video formats": the component steady and centred on a plain background).
   The page plays the real installed Command palette (r/core.json and r/command-palette.json) live, with its own commands.
   OUTSIDE (lab only): the preview's story goes; in its place the clip's person types "tok" a letter every 0.18 s (the
   story's own pace), presses Enter (the token export runs: its tile turns into a spinner, the footer says what ran), and
   presses Escape, which clears the search and brings the whole list back. Keys are pressed on the search field, as a
   keyboard would; there is no pointer (a command palette is driven from the keyboard).
   The loop: the list narrows letter by letter, the command runs, the list opens again; then a 0.3 s blur back to frame 0
   (the footer's "Ran: …" stays until a new search, so the palette can't come back to frame 0 on its own). No camera push.
   Run: node lab/clips/command-palette/make.js   (writes index.html beside this script with shell.js; edit these, not that) */
const { build, part, swapIn } = require('./shell.js');
const ID = 'command-palette';
let js = part(ID, '.js');
js = swapIn(js, /  \/\/ the preview's story: someone types "tok"[\s\S]*?\n  \}\);\n/, '', 'story');
const Q = '.cpl-q';
build({ dir:__dirname, ID, NAME:'Command palette', js, PRE:.4, L:3.75, SEAM:{ t0:3.45, t1:3.75 }, B:2.1, WIDTH:440,
  SIG:`card => { const q = s => card.querySelector(s); return JSON.stringify(q('.cpl-q').value) + ' | ' + [...card.querySelectorAll('.cpl-i:not([data-ghost])')].map(b => (b.classList.contains('hl') ? '*' : '') + b.dataset.k).join(',') + ' | ' + q('.cpl-st').textContent; }`,
  ACTS:[
    { t:.45, on:Q, type:'t' }, { t:.63, on:Q, type:'to' }, { t:.81, on:Q, type:'tok' },   // the search narrows letter by letter
    { t:1.35, on:Q, key:'Enter' },                                                       // run the token export
    { t:2.6, on:Q, key:'Escape' }                                                        // clear: the whole list comes back
  ] });
