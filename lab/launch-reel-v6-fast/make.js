/* "Launch reel v6, fast" (owner, 2 Dec: "speed up the one before, the one that was 1:10, just make it 50% faster and more
   snappier"): v6 exactly (lab/launch-reel-v6: the same twenty shots, order, framing, windows and story cuts, the switcher and
   its hard cut into dark, no end card), played 1.5 times as fast. The film's clock advances SPEED x 1/60 s of this page's
   time per output frame (the capture's virtual clock), so every output frame is a frame rendered at that moment: a shot of
   L s here lasts L / 1.5 s in the film, at a true 60 fps, with nothing dropped or blended. In a browser the page plays at its
   own pace (its components' CSS motion keeps the real clock); the film is the 1.5x one.
   Snappier: each shot's entrance is 0.25 s in the film (.375 s of this page's time) and has no blur, only its fade and its
   scale from .96 to 1.
   Run: node lab/launch-reel-v6-fast/make.js   (writes index.html beside this script; edit this, not that). Lab only.
   ---------- v6's notes ---------- */
/* "Launch reel v3" (owner, 2 Dec): the launch reel as plain cuts. The owner turned down the wall with camera flights
   (lab/launch-reel) and the continuous glide with the wordmark (lab/launch-reel-v2): "Do not start with any DesignMe dev ...
   Just show the components playing ... blur zoom-in, entrance fade-in animation, and then do a cut ... You should match the
   movement of the component ... Do not add any movement animations ... There should be more focus on the component ...
   Just maybe add 12. The switch from light to dark mode should be instant. There shouldn't be any drawing effect." So:
   - one 1920x1200 (16:10) video at 60 fps, nothing in it but components playing: no wordmark, title, end card or words of ours;
   - 12 live components (tools/site/live.js), one shot each, the component alone, centred and large on its look's own page
     colour. The camera never moves: each shot is filmed at one fixed zoom (a device pixel ratio, so it is sharp);
   - each shot opens with the one added motion, a 0.45 s entrance (opacity 0 to 1, blur 12px to 0 in video pixels, scale .96
     to 1, on a soft ease-out); then the component plays its own demo story, live, unchanged and at its own pace (the
     preview's pointer unseen, as in the earlier reels), and the shot cuts hard to the next where its own motion finishes or
     slows (found from the frames: where the frame-to-frame difference falls off after its key action);
   - the order matches the motion across the cuts (each component's main direction, surveyed from where its frame
     differences move); the look changes only at a cut, instantly, between Soft light and Soft dark.
   The components are the real installs (r/core.json, r/<id>.json), each in its own frame at its normal size. A shot starts
   at story time S0 (the component is mounted S0 s before the shot, unseen) and lasts L s.
   ?shot=k shows shot k alone (the capture films each shot by itself); ?manual waits for SC.go().
   v4 (same day): Soft light only, constant movement inside each shot and across the cuts (see FINAL and ADOPT).
   v6 (owner, 2 Dec: "let's do a switcher animation now with the dark and light mode and create a nice blur fade zoom out zoom
   in transition and play some more components in dark mode"): v4's twelve light shots as they are; then the switcher, its
   own short shot with the same entrance: Profile menu (Soft light) opened by the lab's arrow, which then clicks the moon on
   the Theme row (pointerdown, click, pointerup, the arrow pressing to .87), and the knob slides to Dark; as the knob lands,
   the transition (TR, below): the light frame zooms out (1 to .94) while it blurs (0 to 16px) and fades, and the first dark
   shot, already playing, zooms in from 1.06 to 1 while it unblurs and fades in, the page colour crossing from light to dark
   on the same soft ease-in-out; then more live components in Soft dark, shot as in v4, ending on the last one's motion
   with a hard cut. ?pair=k films shot k-1 and shot k (the transition between them) together.
   v6c (owner, 2 Dec): no transition into dark ("why no normal change, instant? don't use blur there"): the switcher cuts hard,
   0.22 s after the page turns dark, to the first dark shot, which opens with the usual entrance; Context meter runs on through
   its compacting; Attachment tray shows its whole load; Event calendar shows more of its story (each at its shot, below).
   (v6 was run as node lab/launch-reel-v6/make.js.) */
const fs = require('fs'), path = require('path');
const REPO = path.resolve(__dirname, '../..');
const LIVE = require(REPO + '/tools/site/live.js');
const reg = id => JSON.parse(fs.readFileSync(`${REPO}/r/${id}.json`, 'utf8')).files;
const part = (id, ext) => reg(id).find(f => f.path.endsWith(ext)).content;
const J = v => JSON.stringify(v).replace(/<\//g, '<\\/').replace(/<!--/g, '<\\!--');
const SIZES = JSON.parse(fs.readFileSync(REPO + '/tools/site/wall-sizes.json', 'utf8')).soft;
const width = id => (SIZES[id] || [0])[0] || (/class="card[^"]*\bwide\b/.test(part(id, '.html')) ? 720 : 440);

const LOOKS = { sl:{ style:'soft', theme:'light', name:'Soft light' }, sd:{ style:'soft', theme:'dark', name:'Soft dark' },
  cl:{ style:'clean', theme:'light', name:'Clean light' }, bd:{ style:'bp', theme:'dark', name:'Blueprint dark' } };

/* ---------- the 12 shots, in order ----------
   [id, look, S0, L, m, dir, cuts]: S0 the component's story time at the shot's first frame (s), L the shot's length (s),
   m the shot's framing (the component's page is 8m x 5m CSS px, filmed at a device pixel ratio of 240/m, so a smaller m is a
   closer, larger shot), dir its main direction of motion (for the record), cuts the pauses taken out of its story (below).
   v4 (owner, 2 Dec: "lets not do dark mode here, just light mode"; "There should be constant movement"; "It has to have
   constant movement going from one to another"): every shot in Soft light; each story's pauses cut down to 3 still frames,
   so the next action starts as the last one settles; each shot opens with an action under way and cuts in the last part
   of a motion. Written in 60 fps frames of the story (f), from the 20 s light survey of each story (frame-to-frame change of
   the component's area: a still run of n frames from frame r loses n - 3 frames at frame r + 2). */
const f = n => n / 60, cutsF = l => l.map(([a, g]) => [f(a) + .001, f(g)]);
const FINAL = [
  // v4's light shots, unchanged
  ['notifications', 'sl', f(3), f(110), 110, 'down: new items arrive at the top and push the list down', cutsF([[45,86],[168,119]])],
  ['agent-lanes', 'sl', f(139), f(188), 120, 'right, then down: the Researcher\'s bars fill, it finishes and the hand-off opens down to the Designer', []],
  // (owner, 2 Dec, trimmed by hand from the 69.65 s cut: the shot ends as the header settles with all five steps ticked, before
  // they fold into the summary and open again, so it never shows the component starting over; its two later cuts fell after that)
  ['thinking', 'sl', f(392), f(210), 104, 'down: steps tick off one under another and the header settles on the summary', []],
  ['agent-tree', 'sl', f(2), f(237), 104, 'down: the tree grows row by row', []],
  ['live-answer', 'sl', f(92), f(247), 104, 'down: the answer streams line by line, follow-ups land at the foot', []],
  ['trace-view', 'sl', f(302), f(215), 120, 'down and right: spans stack below, the playhead runs right', cutsF([[496,1],[502,59]])],
  // v6c (owner, 2 Dec: "you can show context compacting before you change to another one"): the shot runs on through the
  // compacting, Compact pressed, the spinner, the bar's parts shrinking back and the count falling to 64.0k with "Freed 120.0k
  // tokens" and Undo arriving, and cuts while the count still eases (story frame 866), before the panel folds into its pill
  ['context-meter', 'sl', f(352), f(260), 104, 'right: the context bar\'s parts grow left to right to 92%, then Compact shrinks them back to 32%', cutsF([[387,36],[459,36],[537,78],[649,104]])],
  ['agent-run-timeline', 'sl', f(180), f(306), 120, 'right: the playhead and the steps run left to right to Done', []],
  ['segmented-control', 'sl', f(3), f(91), 104, 'right: the knob slides back right and the month steps in', cutsF([[31,124],[184,7],[198,144]])],
  // (2 Dec, after the rows moved onto their columns: a last flicker before the first pause is gone, so that pause loses two
  // more frames to keep 6 still frames)
  // (v6 fast: the second pause is cut from 3 frames sooner and 5 longer, [281,146] for v6's [284,141]: at 1.5x the still
  // frames either side of it met in a run of 7 film frames; now 4)
  ['health-score', 'sl', f(3), f(195), 118, 'in place: the score ring sweeps round, the tab knob slides right', cutsF([[58,127],[281,146]])],
  ['command-palette', 'sl', f(101), f(274), 104, 'in place: the list narrows as it is typed into, runs, opens again and runs Invite', cutsF([[153,5],[162,20],[244,1],[249,53],[338,5],[415,21]])],
  ['toast-stack', 'sl', f(392), f(285), 104, 'in place: the toasts morph into their results and one is swiped away', []],
  // v6: the switcher (no story of its own: the lab's arrow opens the menu and picks Dark; see SWITCH)
  // v6b (owner, 2 Dec: "The one with the mode switch should definitely stay longer, to show the switch of the component"): the
  // click on the moon is the component's own real click, so the page turns dark with the knob, and the shot stays on the dark
  // menu, the arrow resting where it clicked, for 1.45 s after the knob lands (3.2 s in all), before the transition
  // v6c (owner, 2 Dec: "you don't have to stay like a second on the dropdown when it changes colour"): the shot cuts 0.22 s
  // after the page turns dark, as the knob lands on Dark (frame 97), with no hold on the dark menu
  // v6 fast (owner, 2 Dec: "it can be sped up but the dropdown could stay a bit longer"): at 1.5x like the rest, the switcher
  // stays on the dark open menu for 0.6 s of the film after the page turns dark (this page's frame 84, the film's 56), the
  // knob landing and the menu settling inside that beat, before the hard cut (138 frames here, 92 in the film, 1.53 s)
  ['profile-menu', 'sl', f(6), f(138), 104, 'down, then right: the arrow opens the menu down from the avatar, picks the moon, the knob slides right to Dark and the page and the menu turn dark', [],
    { own:true, home:{ to:'.pfm-tr', dx:-170, dy:120 },
      acts:[{ t:0, d:.55, to:'.pfm-tr', fx:.3, press:.6 }, { t:.72, d:.62, to:'.pfm-tho[data-v="dark"]', fx:.58, fy:.66, press:1.4, sets:'theme' }] }],
  // v6: Soft dark, the first one entering through the transition
  // (windows from the 14 s Soft dark survey of twenty live components not in v4, framed as v4: 104, or 120 for the wide ones)
  // (each window starts after any one-frame jump of the component's box: Attachment tray's list arriving at 2.27 s; Plan
  // review, whose rows grow in one frame as its steps run, is left out)
  // v6b (owner, 2 Dec: "For the uploader component use the second variant with the 3 visuals uploading in a 3-column grid"):
  // Attachment tray's second design, Composer (DESIGNS, below), from its 14 s Soft dark survey: the shot opens as the three
  // files' uploads count up and cuts as the last one is read and ticks
  // v6c (owner, 2 Dec: "show the full upload component when you select it, and then you load it, show it load in full"; "why no
  // normal change, instant? don't use blur there"): the shot opens on the whole composer as the files are dragged over it, just
  // before they drop, with the usual entrance and a hard cut from the switcher (no transition); it plays every step of the
  // load, the tray growing, each thumbnail counting to 100%, Reading, and each tick, and cuts as Pricing.fig's tick, the last,
  // still eases. Only the still stretches are cut (to 3 to 6 frames)
  // v6 fast (owner, 2 Dec: "make the uploading a bit longer too, you can't see the first frame"): filmed at 1.25x (speed), and
  // from 52 story frames sooner, so the composer with the files dragged over it ("Drop to attach") is on screen about 0.5 s of
  // the film after the 0.25 s entrance before they drop; the load plays through to the same last tick (story frame 413). A
  // still stretch of the drag-over's bobbing icon is cut by 3 frames (story frame 161)
  ['attachment-tray', 'sd', f(108), f(295), 104, 'in place: the files drop into the composer, the tray grows, each upload counts to 100%, is read and ticks', cutsF([[161,3],[392,6]]), { speed:1.25 }],
  ['run-drawer', 'sd', f(312), f(171), 120, 'down and right: steps join the list one under another, their bars grow right', []],
  // v6c (owner, 2 Dec: "show more of the calendar effects too, it's too short"): from the week filling in, the scan of 4
  // calendars sweeping down the days and the slot offered, then the person (unseen, as the stories' own pointer is) asks for
  // another, the next best slot takes over, and books it: the event settles in and the button says the invites went out
  // (the presses at 2.55 s and 3.15 s of the shot, each as the last change settles; the 170 ms wait before the button's words
  // change after Book is cut to its last frames, story frame 229)
  ['event-calendar', 'sd', f(2), f(214), 120, 'down: the week fills in, the free-time scan sweeps down the days, a slot is offered, the next one is asked for and booked', cutsF([[39,32],[229,3]]),
    { acts:[{ press:2.55, to:'.ecx-e.sug:not(.alt) .ecx-sg .n' }, { press:3.15, to:'.ecx-e.sug .ecx-sg .y' }] }],
  ['terminal-stream', 'sd', f(125), f(236), 120, 'down: the build\'s output streams in line by line', []],
  ['web-search', 'sd', f(362), f(234), 104, 'down: searches and the pages read stream in under each other', []],
  ['knowledge-sources', 'sd', f(372), f(166), 104, 'down, then right: a website joins the sources, a scanned PDF fails with its fix, bars fill right', []],
  // v6 fast (owner, 2 Dec: "fade out blur zoom out at the end"): the last shot plays on 0.6 s of the film more (real 1.5x
  // frames, 282 here, 188 in the film), and over those last 0.6 s the frame zooms out from 1 to .94 about the component's
  // centre, blurs from 0 to 12 px and fades to the dark page colour on a soft ease-in, then 3 frames of plain #1a1a1a (OUTRO)
  ['run-cost', 'sd', f(410), f(282), 104, 'right: the credits bar fills right and counts up to the 90% cap, where it pauses and turns to the warning colour', []],
];
/* v6b: a component shown in one of its card's designs (tools/pages/data/designs.json, written by tools/site/build.js's
   designsOf: the design's markup, its CSS and the script that switches it, run after the component's own), picked as its card's
   switch picks it (card._dv); the switch itself is not filmed */
const DESIGNS = { 'attachment-tray':'composer' };
// the survey (SURVEY=1): each candidate from its start for 16 s, one framing, to see where and when it moves
const SURVEY_IDS = (process.env.SURVEY_IDS || '').split(',').filter(Boolean);
const LIST = SURVEY_IDS.length ? SURVEY_IDS.map(id => [id, process.env.SURVEY_LOOK || 'sl', 0, +(process.env.SURVEY_L || 16), +(process.env.SURVEY_M || 140), '?', []]) : FINAL;
LIST.forEach(([id]) => { if (!LIVE.includes(id)) throw new Error(id + ' is not live'); });
if (!SURVEY_IDS.length && new Set(LIST.map(l => l[0])).size !== LIST.length) throw new Error('a component is in twice');

/* v6b (owner, 2 Dec: "make the bg of the dark mode a bit lighter, the full dark is too dark"): the page colour behind the dark
   shots, from Soft dark's #111111 towards its card surface #262626, with a clear step to the cards left */
const DARK_BG = '#1a1a1a';
// v6 fast: the film runs at SPEED; the entrance is .25 s of the film (ENT in this page's time), with no blur
const SPEED = 1.5, FPS = 60, ENT = .25 * SPEED, BLUR = 0, SCALE0 = .96, W = 1920, H = 1200;
// v6 fast: the outro over the last shot's last 0.6 s of the film (in this page's time), its zoom, blur and ease-in, and the
// plain dark frames after it. The film applies it to the filmed frames with the sub-pixel camera (the capture's outro.py);
// the page shows the same when it plays in a browser
const OUT_T = .6 * SPEED, OUT_Z = .94, OUT_BLUR = 12, OUT_TAIL = 3;
/* v6 fast, the loop ending (owner, 2 Dec: "loop it to the first component"; ?loop, the film launch-reel-v6-fast-loop.mp4): the
   same outro, but the page colour crosses from the dark page to the light shots' page colour on the same ease, with no dark
   frames after it, so the reel's last frame is the light page and Notifications' entrance follows it when the video repeats
   (the loop film starts on the entrance's second frame, its first being that plain light page). Run cost is cut sooner
   (LOOP_L frames here, 152 in the film) so the outro starts while its count still climbs and ends as it turns to the warning
   colour at its cap, rather than over the paused card */
const LOOP_L = 228;
/* v6: the transition into dark (TR s on a soft ease-in-out, cubic-bezier(.45,0,.55,1)): the outgoing frame's component zooms
   out to Z_OUT and blurs to TBLUR video px as it fades; the incoming one zooms in from Z_IN and unblurs as it fades in; the
   page colour between them crosses on the same curve. Neutral only: no colour of ours, no glow */
const TR = .7, TBLUR = 16, Z_OUT = .94, Z_IN = 1.06;
/* the story's waits, shortened (the re-timing): each cut [a, g] takes g s out of the story's own clock at story time a, so
   every wait that spans a (a pause between two actions) ends g s sooner. Cuts sit only where nothing moves, so no animation
   is sped up: animations run on the page's clock, and only the story's timers and its reading of the time are moved (see
   ADOPT). realOf(cuts, x) is the real time (s since the mount) at which the story reaches its own time x */
const realOf = (cuts, x) => { let d = 0; for (const [a, g] of cuts){ if (x >= a + g) d += g; else if (x > a) d += x - a; } return x - d; };
let at = 0;
const SHOTS = LIST.map(([id, look, S0, L, m, dir, cuts = [], o = {}], k) => {
  cuts = cuts.slice().sort((p, q) => p[0] - q[0]);
  cuts.forEach(([a, g], i) => { if (!(g > 0) || (i && a < cuts[i - 1][0] + cuts[i - 1][1])) throw new Error(id + ': bad cuts'); });
  const s = { k, id, look, S0, L, m, dir, cuts, R0:+realOf(cuts, S0).toFixed(4), a:+at.toFixed(4), vw:8 * m, vh:5 * m, dsf:+(240 / m).toFixed(6), w:width(id),
    enter:o.enter || 'blur', out:0, acts:o.acts || null, home:o.home || null, own:!!o.own, speed:o.speed || SPEED,
    // (speed: how fast the capture films the shot; ent: its entrance in this page's time, .25 s of the film at that speed)
    ent:+(.25 * (o.speed || SPEED)).toFixed(4) };
  at += Math.round(L * FPS) / FPS; return s;
});
// a shot that enters through the transition keeps the one before it on screen (and playing) for TR s more, at the same framing
SHOTS.forEach((s, k) => { if (s.enter !== 'trans') return; const p = SHOTS[k - 1];
  if (!p || p.m !== s.m) throw new Error(s.id + ': the transition needs the shot before it at the same framing'); p.out = TR; });
const T = +at.toFixed(4), N = Math.round(T * FPS);

const FONTS = ['400', '500', '600'].map(w => `@font-face{font-family:"Inter";font-weight:${w};font-display:block;src:url(../../fonts/inter-latin-${w}-normal.woff2) format("woff2")}`).join('\n');
const SEED = '(function(){var s=7;Math.random=function(){s=(s*16807)%2147483647;return (s-1)/2147483646;};})();';

// in each frame: the page's clock (one clock drives every frame), and an IntersectionObserver that always reports the
// component on screen
// The story's own clock in each frame (the re-timing). The frame's timers run on a queue of their own, in story time; the
// story's clock runs with the page's clock, except across a cut [a, g] (story ms since the mount): there it steps through
// the timers that fall due inside the cut, each at its own story time, then jumps to the cut's end, all at once. A wait
// that spans a cut ends that much sooner; CSS and Web Animations keep the page's clock, so no animation is sped up.
const ADOPT = `(function(){ var P = window.parent; if (!P || P === window) return;
  var Q = [], nid = 1, D = 0, cuts = [], ci = 0, skip = null, head = null, busy = false;
  var rnow = function(){ return P.performance.now(); };
  var now = function(){ return skip ? skip.s : rnow() + D; };
  var put = function(t){ var i = Q.length; while (i > 0 && (Q[i - 1].due > t.due || (Q[i - 1].due === t.due && Q[i - 1].id > t.id))) i--; Q.splice(i, 0, t); };
  var run = function(t){ Q.splice(Q.indexOf(t), 1); if (t.every != null){ t.due += t.every; put(t); }
    try { t.fn.apply(null, t.args); } catch (e) { console.error(e); } };
  var plan = function(){ if (busy) return; if (head !== null){ P.clearTimeout(head); head = null; }
    var r = rnow(), at;
    if (skip) at = r;
    else { var s = Math.min(Q.length ? Q[0].due : Infinity, ci < cuts.length ? cuts[ci][0] : Infinity); if (s === Infinity) return; at = s - D; }
    head = P.setTimeout(tick, Math.max(0, at - r)); };
  // (a timer falling due inside a cut runs at its own story time, and the story's promises it resolves run before the next
  // one does: the queue waits out the microtasks in between, so a chain of waits keeps its order and spacing in no time)
  var tick = async function(){ head = null; busy = true;
    try { for (var n = 0; n < 100000; n++){
      if (!skip){
        var s = rnow() + D, c0 = ci < cuts.length ? cuts[ci][0] : Infinity;
        if (Q.length && Q[0].due <= s && Q[0].due <= c0){ run(Q[0]); continue; }
        if (s >= c0){ skip = { s:c0, end:c0 + cuts[ci][1] }; ci++; continue; }
        break;
      }
      if (!Q.length || Q[0].due > skip.end){ D = skip.end - rnow(); skip = null; continue; }
      skip.s = Math.max(skip.s, Q[0].due);
      while (Q.length && Q[0].due <= skip.s) run(Q[0]);
      for (var h = 0; h < 64; h++) await null;
    } } finally { busy = false; plan(); } };
  window.__warpSet = function(list){ var m = now(); cuts = (list || []).map(function(c){ return [m + c[0], c[1]]; }); ci = 0; plan(); };
  window.__warpOff = function(){ cuts = []; ci = 0; if (skip){ D = skip.s - rnow(); skip = null; } plan(); };
  window.setTimeout = function(f, ms){ var t = { id:nid++, due:now() + Math.max(0, +ms || 0), fn:f, args:[].slice.call(arguments, 2) }; if (typeof f === 'function'){ put(t); plan(); } return t.id; };
  window.setInterval = function(f, ms){ var e = Math.max(1, +ms || 0), t = { id:nid++, due:now() + e, every:e, fn:f, args:[].slice.call(arguments, 2) }; if (typeof f === 'function'){ put(t); plan(); } return t.id; };
  window.clearTimeout = window.clearInterval = function(id){ for (var i = 0; i < Q.length; i++) if (Q[i].id === id){ Q.splice(i, 1); plan(); break; } };
  window.requestAnimationFrame = function(f){ return P.requestAnimationFrame(function(){ f(now()); }); };
  window.cancelAnimationFrame = function(i){ return P.cancelAnimationFrame(i); };
  performance.now = now;
  Date.now = function(){ return P.Date.now() + now() - rnow(); };
  if (P.__vt) P.__vt.addDoc(document);
  window.IntersectionObserver = function(cb){ var self = this, on = true;
    this.observe = function(el){ setTimeout(function(){ if (on) cb([{ target:el, isIntersecting:true, intersectionRatio:1 }], self); }, 0); };
    this.unobserve = function(){}; this.disconnect = function(){ on = false; }; this.takeRecords = function(){ return []; }; };
})();`;

// the component's layer in its frame: mount (as a card mounts on the site, without the site's entrance, so its first frame is
// its story's start), unmount, and what it measures (its box with any open popover, and a signature of what it shows)
const LAYER = `(() => {
  const CF = window.CF, host = document.querySelector('.sc-c'), ptr = document.getElementById('ptr');
  const ACTS = CF.acts || [], HOME = CF.home || null;
  let card = null, P = null, mi = -1, done = new Set();
  const hash = s => { let h = 0; for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0; return (h >>> 0).toString(36); };
  // v6, the switcher's person (as in lab/six-reel): the lab's arrow glides on shallow arcs and presses to .87; each press is a
  // pointerdown, a click and a pointerup on its target, so it never leaves a focus ring
  const rect = el => { const b = el.getBoundingClientRect(); return { x:b.left, y:b.top, w:b.width, h:b.height }; };
  const q = s => card && card.querySelector(s);
  const bez = (x1, y1, x2, y2) => t => { if (t <= 0) return 0; if (t >= 1) return 1; let lo = 0, hi = 1, m = t;
    for (let i = 0; i < 40; i++){ m = (lo + hi) / 2; const x = 3 * (1 - m) * (1 - m) * m * x1 + 3 * (1 - m) * m * m * x2 + m * m * m; if (x < t) lo = m; else hi = m; }
    return 3 * (1 - m) * (1 - m) * m * y1 + 3 * (1 - m) * m * m * y2 + m * m * m; };
  const CUR = bez(.4, .1, .2, 1), FADE = bez(.4, 0, .2, 1), cl = u => Math.max(0, Math.min(1, u));
  const spot = a => { const el = q(a.to); if (!el || !el.getClientRects().length) return null; const r = rect(el); return { x:r.x + r.w * (a.fx ?? .5), y:r.y + r.h * (a.fy ?? .55) }; };
  const pressAt = (t, at) => { const d = t - at; if (d < 0) return 1; if (d < .033) return 1 - .13 * d / .033; if (d < .063) return .87; if (d < .113) return .87 + .13 * FADE((d - .063) / .05); return 1; };
  const ev = (el, type) => el && el.dispatchEvent(new PointerEvent(type, { bubbles:true, cancelable:true, composed:true, pointerType:'mouse', isPrimary:true }));
  window.RUN = {
    mount(cuts){ if (card && card._c) card._c.stop(); if (window.__warpSet) __warpSet((cuts || []).map(c => [c[0] * 1000, c[1] * 1000]));
      host.innerHTML = CF.html; card = host.firstElementChild; if (CF.dv) card._dv = CF.dv; DM.mount(card, true);
      // the switcher has no story of its own: the arrow is the person (as when a visitor takes over, the demo stops)
      if (CF.own && card._c) card._c.mine = true;
      P = null; mi = -1; done = new Set(); ACTS.forEach(a => { a.from = a.pin = a.last = a.rel = null; }); },
    // what the person does at shot time t: each press once
    acts(t){ if (!card) return;
      ACTS.forEach((a, i) => {
        if (a.press == null || t < a.press - 1e-6 || done.has(i)) return;
        done.add(i); const el = q(a.on || a.to); if (!el) return;
        const r = rect(el), at = P || a.last || spot(a); a.rel = { el, dx:at.x - r.x, dy:at.y - r.y };
        ev(el, 'pointerdown'); el.click(); ev(el, 'pointerup');
        // v6b: the arrow's click is a script's, so the component's own branch for a real click (Profile menu's theme choice
        // sets the page's theme) is run for it, as the component writes it: the page turns dark with the knob
        if (a.sets === 'theme' && el.dataset.v){ const root = document.documentElement; if (el.dataset.v === 'system') delete root.dataset.theme; else root.dataset.theme = el.dataset.v;
          // (the lab's frame takes the page's new colour scheme too: a frame whose scheme differs from its page's gets the
          // browser's own opaque canvas, #121212 in dark, in place of the page colour behind it)
          if (window.frameElement) frameElement.style.colorScheme = el.dataset.v === 'dark' ? 'dark' : el.dataset.v === 'light' ? 'light' : ''; }
      }); },
    // the arrow at shot time t
    person(t){
      const moves = ACTS.filter(a => a.d != null);
      if (!card || !ptr || !moves.length){ if (ptr) ptr.style.opacity = 0; return; }
      const home = () => { const r = rect(q(HOME.to)); return { x:r.x + r.w / 2 + HOME.dx, y:r.y + r.h / 2 + HOME.dy }; };
      let j = -1; for (let i = 0; i < moves.length; i++) if (moves[i].t <= t + 1e-6) j = i;
      if (j !== mi){ mi = j; if (j >= 0) moves[j].from = P ? { x:P.x, y:P.y } : null; }
      if (j < 0) P = home();
      else {
        const m = moves[j], e = CUR(cl((t - m.t) / m.d));
        const dest = m.pin || spot(m) || m.last; m.last = dest;
        const from = m.from || home(), dx = dest.x - from.x, dy = dest.y - from.y, n = Math.hypot(dx, dy) || 1, a = .1 * n;
        let cp = { x:(from.x + dest.x) / 2 - dy / n * a, y:(from.y + dest.y) / 2 + dx / n * a };
        if (cp.y > (from.y + dest.y) / 2) cp = { x:from.x + dest.x - cp.x, y:from.y + dest.y - cp.y };
        P = { x:(1 - e) * (1 - e) * from.x + 2 * (1 - e) * e * cp.x + e * e * dest.x, y:(1 - e) * (1 - e) * from.y + 2 * (1 - e) * e * cp.y + e * e * dest.y };
        if (m.rel && m.rel.el.isConnected){ const r = rect(m.rel.el); P = { x:r.x + m.rel.dx, y:r.y + m.rel.dy }; m.pin = P; }
      }
      let sc = 1; moves.forEach(m => { if (m.press != null) sc = Math.min(sc, pressAt(t, m.press)); });
      ptr.style.opacity = 1;
      ptr.style.transform = 'translate(' + (P.x - 6 * sc).toFixed(3) + 'px,' + (P.y - 3.5 * sc).toFixed(3) + 'px) scale(' + sc.toFixed(4) + ')';
    },
    unmount(){ if (card && card._c) card._c.stop(); host.innerHTML = ''; card = null; if (window.__warpOff) __warpOff(); },
    state(){ if (!card) return null;
      const r = card.querySelector('.stage-in').getBoundingClientRect(); let x0 = r.left, y0 = r.top, x1 = r.right, y1 = r.bottom;
      document.querySelectorAll('.pop').forEach(p => { if (!p.getClientRects().length) return; const cs = getComputedStyle(p); if (cs.visibility === 'hidden' || +cs.opacity < .05) return;
        const b = p.getBoundingClientRect(); if (b.width < 2 || b.height < 2) return; x0 = Math.min(x0, b.left); y0 = Math.min(y0, b.top); x1 = Math.max(x1, b.right); y1 = Math.max(y1, b.bottom); });
      return { x:x0, y:y0, w:x1 - x0, h:y1 - y0, sig:hash(card.textContent + '|' + card.querySelectorAll('*').length + (ptr ? '|' + ptr.style.transform : '')) }; },
    ready:() => Promise.all(['400', '500', '600'].map(w => document.fonts.load(w + ' 14px Inter'))).then(() => document.fonts.ready)
  };
})();`;

const FRAME_CSS = `
html,body{margin:0;height:100%;overflow:hidden;background:transparent}
body{font-family:var(--dm-sans);font-size:14px;color:var(--dm-fg)}
/* the component in the middle of its frame, at its natural size; it stays centred as it grows */
.stage-inner{position:absolute;inset:0;display:flex;align-items:center;justify-content:center}
.sc-c{flex:none;width:var(--w)}
.sc-c>[data-c]{width:100%}
.sc-c>[data-c]>.stage-in{max-width:none}
/* no pointer: the preview's own hand stays unseen (the story still moves and presses it) */
.hand{visibility:hidden!important}
body>.tip{visibility:hidden!important}
/* v6b: a card's design switch is not filmed */
.dm>.demo{display:none!important}
/* v6: the lab's arrow (the switcher's person), above everything it points at */
.sc-ptr{position:absolute;left:0;top:0;width:28px;height:28px;transform-origin:0 0;pointer-events:none;opacity:0;z-index:200;filter:drop-shadow(0 1px 1.5px rgba(0,0,0,.22))}
.sc-ptr svg{position:absolute;left:0;top:0;overflow:visible}`;
const PTR = `<div class="sc-ptr" id="ptr" aria-hidden="true"><svg width="28" height="28" viewBox="0 0 28 28"><path d="M6 3.5v18.2l4.4-4.2 2.8 6.6 3.1-1.3-2.8-6.5h6.1z" fill="#0a0a0a" stroke="#fff" stroke-width="1.6" stroke-linejoin="round"/></svg></div>`;

const ids = [...new Set(SHOTS.map(s => s.id))];
const DSN = JSON.parse(fs.readFileSync(REPO + '/tools/pages/data/designs.json', 'utf8'));
const COMPS = Object.fromEntries(ids.map(id => { const d = DESIGNS[id] && DSN[id];
  if (DESIGNS[id] && !d) throw new Error(id + ' has no designs');
  return [id, d ? { html:d.html.trim(), css:part(id, '.css') + '\n' + d.css, js:part(id, '.js') + '\n' + d.js, dv:DESIGNS[id] }
    : { html:part(id, '.html').trim(), css:part(id, '.css'), js:part(id, '.js') }]; }));

const page = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex, nofollow">
<title>Launch reel v6 fast · Designme.dev lab</title>
<link rel="icon" href="../../favicon.svg" type="image/svg+xml">
<!-- 2 Dec: launch reel v6 fast, 1920x1200, filmed at ${SPEED}x to ${(T / SPEED).toFixed(2)} s (${T.toFixed(2)} s of this page's time): v4's twelve light shots, then the switcher (Profile menu: the arrow picks
     Dark), a hard cut into Soft dark, and more live components in Soft dark, each with its pauses cut
     short and a hard cut while it still moves. Lab only; nothing ships from here. Written by make.js beside this page: edit
     that, not this -->
<style>
${FONTS}
html,body{margin:0;height:100%;overflow:hidden;background:#0b0b0b}
/* the frame: 1920x1200, scaled to fit the window when it is not being filmed */
.sc-fit{position:absolute;left:0;top:0;width:1920px;height:1200px;transform-origin:0 0;overflow:hidden;background:#f7f7f7}
/* a shot: its component's page, 8m x 5m CSS px, scaled up to the frame (filmed, the device pixel ratio does that) */
.sc-shot{position:absolute;left:0;top:0;transform-origin:0 0;visibility:hidden}
.sc-run{position:absolute;inset:0;width:100%;height:100%;border:0;display:block;pointer-events:none;background:transparent;transform-origin:50% 50%}
.sc-film .sc-fit{width:100%;height:100%;transform:none!important}
.sc-film .sc-shot{transform:none!important;width:100%!important;height:100%!important}
</style>
</head>
<body>
<div class="sc-fit" id="fit"></div>
<script>
(() => {
  const SHOTS_ALL = ${J(SHOTS)}, COMPS = ${J(COMPS)}, LOOKS = ${J(LOOKS)};
  const CORE_CSS = ${J(part('core', 'core.css'))}, CORE_JS = ${J(part('core', 'core.js'))};
  const FONTS = ${J(FONTS)}, FRAME_CSS = ${J(FRAME_CSS)}, ADOPT = ${J(ADOPT)}, LAYER = ${J(LAYER)}, SEED = ${J(SEED)}, PTR = ${J(PTR)};
  // (SPEED: the capture films this page at 1.5x, stepping its clock SPEED / FPS s per output frame)
  const SPEED = ${SPEED}, FPS = ${FPS}, ENT = ${ENT}, BLUR = ${BLUR}, SCALE0 = ${SCALE0}, W = ${W}, H = ${H};
  const DARK_BG = ${J(DARK_BG)}, OUT_T = ${OUT_T}, OUT_Z = ${OUT_Z}, OUT_BLUR = ${OUT_BLUR}, OUT_TAIL = ${OUT_TAIL}, LOOP_L = ${LOOP_L};
  const LOOP = new URLSearchParams(location.search).has('loop');
  if (LOOP) SHOTS_ALL[SHOTS_ALL.length - 1].L = LOOP_L / FPS;
  const TR = ${TR}, TBLUR = ${TBLUR}, Z_OUT = ${Z_OUT}, Z_IN = ${Z_IN};
  const q = new URLSearchParams(location.search), MANUAL = q.has('manual'), ONE = q.has('shot') ? +q.get('shot') : null, PAIR = q.has('pair') ? +q.get('pair') : null;
  // one shot alone (?shot=k): its own clock, frame 0 its first frame; a transition (?pair=k): shot k-1 from its first frame,
  // then shot k entering through the transition
  const solo = s => Object.assign({}, s, { a:0, out:0, enter:s.enter === 'trans' ? 'none' : s.enter });
  const SHOTS = PAIR != null ? [Object.assign({}, SHOTS_ALL[PAIR - 1], { a:0 }), Object.assign({}, SHOTS_ALL[PAIR], { a:+(Math.round(SHOTS_ALL[PAIR - 1].L * FPS) / FPS).toFixed(4) })]
    : ONE == null ? SHOTS_ALL : [solo(SHOTS_ALL[ONE])];
  const T = SHOTS.reduce((s, x) => Math.max(s, x.a + Math.round(x.L * FPS) / FPS), 0), N = Math.round(T * FPS);
  const PREROLL = Math.max(0, ...SHOTS.map(s => s.R0 - s.a));
  const fit = document.getElementById('fit');

  /* the entrance: a soft ease-out (cubic-bezier(.22,1,.36,1)) */
  const bez = (x1, y1, x2, y2) => t => {
    if (t <= 0) return 0; if (t >= 1) return 1;
    let lo = 0, hi = 1, m = t;
    for (let i = 0; i < 40; i++){ m = (lo + hi) / 2; const x = 3 * (1 - m) * (1 - m) * m * x1 + 3 * (1 - m) * m * m * x2 + m * m * m; if (x < t) lo = m; else hi = m; }
    return 3 * (1 - m) * (1 - m) * m * y1 + 3 * (1 - m) * m * m * y2 + m * m * m;
  };
  const EASE = bez(.22, 1, .36, 1);
  /* v6, the transition: a soft ease-in-out (cubic-bezier(.45,0,.55,1)) */
  const EASE_IO = bez(.45, 0, .55, 1);
  /* v6 fast: the outro's soft ease-in, cubic-bezier(.4,0,1,1) */
  const EASE_IN = bez(.4, 0, 1, 1);
  const rgb = c => { c = c.replace('#', ''); if (c.length === 3) c = c.replace(/./g, x => x + x); return [0, 2, 4].map(i => parseInt(c.slice(i, i + 2), 16)); };
  const mix = (a, b, e) => { const A = rgb(a), B = rgb(b); return 'rgb(' + A.map((v, i) => Math.round(v + (B[i] - v) * e)).join(',') + ')'; };

  /* ---------- the frames: one per shot ---------- */
  const doc = s => { const L = LOOKS[s.look], c = COMPS[s.id];
    return '<!doctype html><html lang="en"' + (L.style === 'bp' ? '' : ' data-style="' + L.style + '"') + ' data-theme="' + L.theme + '"><head><meta charset="utf-8"><style>' + FONTS + '\\n' + CORE_CSS + '\\n' + c.css + '\\n' + FRAME_CSS +
    '\\n:root{--w:' + s.w + 'px}:root[data-theme="dark"]{--dm-page:' + DARK_BG + '!important}</style></head><body><div class="stage-inner"><div class="sc-c"></div></div>' + (s.acts ? PTR : '') +
    '<script>' + ADOPT + '\\n' + SEED + '<\\/script><script>window.CF = ' + JSON.stringify({ html:c.html, acts:s.acts, home:s.home, own:s.own, dv:c.dv || null }).replace(/<\\//g, '<\\\\/') + ';<\\/script><script>' + CORE_JS + '\\n' + c.js + '<\\/script><script>' + LAYER + '<\\/script></body></html>'; };
  // v6b: a frame's page colour, read as it is now (the switcher's turns dark when its theme is picked)
  const bgOf = R => (R.f.contentDocument && getComputedStyle(R.f.contentDocument.documentElement).getPropertyValue('--dm-page').trim()) || R.bg;
  const F = SHOTS.map(s => {
    const box = document.createElement('div'); box.className = 'sc-shot';
    box.style.width = s.vw + 'px'; box.style.height = s.vh + 'px'; box.style.transform = 'scale(' + (W / s.vw) + ')';
    const f = document.createElement('iframe'); f.className = 'sc-run'; f.tabIndex = -1; f.setAttribute('aria-hidden', 'true'); f.title = s.id + ', ' + LOOKS[s.look].name;
    f.style.colorScheme = LOOKS[s.look].theme; box.appendChild(f); fit.appendChild(box);
    return { box, f, bg:'#f7f7f7', mounted:false, gone:false };
  });

  /* ---------- the clock ---------- */
  let t0 = 0, cur = -1;
  function shotAt(t){ let k = 0; for (let i = 0; i < SHOTS.length; i++) if (t >= SHOTS[i].a - 1e-6) k = i; return k; }
  function runs(t){
    SHOTS.forEach((s, i) => { const R = F[i];
      const end = s.a + Math.round(s.L * FPS) / FPS + s.out;
      if (!R.mounted && t >= s.a - s.R0 - 1e-6){ R.mounted = true; R.f.contentWindow.RUN.mount(s.cuts); }
      if (R.mounted && !R.gone && t >= end - 1e-6 && i < SHOTS.length - 1){ R.gone = true; R.f.contentWindow.RUN.unmount(); }
      if (R.mounted && !R.gone && s.acts) R.f.contentWindow.RUN.acts(t - s.a);
    });
  }
  const look = (R, op, bl, sc) => {
    R.f.style.opacity = op >= 1 ? '' : op.toFixed(4);
    R.f.style.filter = bl > .002 ? 'blur(' + bl.toFixed(4) + 'px)' : '';
    R.f.style.transform = Math.abs(sc - 1) < 1e-6 ? '' : 'scale(' + sc.toFixed(5) + ')';
  };
  // the shot on screen and its entrance (the only motion of ours); the look changes at the cut, at once
  // v6: a shot that enters through the transition shows the one before it as well, for TR s
  function show(t){
    const k = shotAt(Math.max(0, t)), s = SHOTS[k], R = F[k];
    const tr = s.enter === 'trans' && k > 0 && t - s.a < TR - 1e-6 ? k - 1 : -1;
    const key = k + '/' + tr;
    if (key !== cur){ F.forEach((x, i) => { x.box.style.visibility = i === k || i === tr ? 'visible' : 'hidden'; }); cur = key; }
    if (tr < 0){ const bg = s.acts ? bgOf(R) : R.bg; if (fit.style.background !== bg){ fit.style.background = bg; document.body.style.background = bg; } }
    if (s.enter === 'blur'){
      const u = Math.max(0, Math.min(1, (t - s.a) / (s.ent || ENT))), e = EASE(u);
      look(R, e, BLUR * (1 - e) * s.vw / W, SCALE0 + (1 - SCALE0) * e);
    } else if (tr >= 0){
      const e = EASE_IO(Math.max(0, Math.min(1, (t - s.a) / TR))), P = SHOTS[tr], O = F[tr];
      look(O, 1 - e, TBLUR * e * P.vw / W, 1 + (Z_OUT - 1) * e);
      look(R, e, TBLUR * (1 - e) * s.vw / W, Z_IN + (1 - Z_IN) * e);
      const bg = mix(bgOf(O), R.bg, e); fit.style.background = bg; document.body.style.background = bg;
    } else if (!SC.film && k === SHOTS.length - 1 && ONE == null && PAIR == null && t > T - OUT_T){
      // the outro (in the film it is applied afterwards, frame by frame, with the sub-pixel camera)
      const e = EASE_IN(Math.min(1, (t - (T - OUT_T)) / OUT_T));
      look(R, 1 - e, OUT_BLUR * e * s.vw / W, 1 + (OUT_Z - 1) * e);
      // (the loop ending: the page colour crosses to the first shot's on the same ease)
      if (LOOP){ const bg = mix(R.bg, F[0].bg, e); fit.style.background = bg; document.body.style.background = bg; }
    } else look(R, 1, 0, 1);
    SHOTS.forEach((x, i) => { if (x.acts && (i === k || i === tr) && F[i].mounted && !F[i].gone) F[i].f.contentWindow.RUN.person(t - x.a); });
    return k;
  }
  function post(){ SC.k = show(SC.t); if (window.__vt) __vt.sync(); }
  function tick(now){
    let t = (now - t0) / 1000;
    if (!SC.film && !MANUAL && t >= T){ t0 += T * 1000 + PREROLL * 1000; F.forEach(R => { if (R.mounted) R.f.contentWindow.RUN.unmount(); R.mounted = R.gone = false; }); cur = -1; t = -PREROLL; }
    runs(t);
    SC.t = t;
    if (!SC.film) post();
    requestAnimationFrame(tick);
  }
  function size(){ if (SC.film){ fit.style.transform = ''; return; } const s = Math.min(innerWidth / W, innerHeight / H); fit.style.transform = 'translate(' + (innerWidth - W * s) / 2 + 'px,' + (innerHeight - H * s) / 2 + 'px) scale(' + s + ')'; }
  window.SC = { ready:false, film:false, T, N, PREROLL, t:0, k:0, SHOTS,
    // ?manual (the capture): the clock starts when SC.go() is called, PREROLL s before frame 0; it returns frame 0's time
    go(){ document.documentElement.classList.toggle('sc-film', SC.film); size(); t0 = performance.now() + PREROLL * 1000; requestAnimationFrame(tick); return t0; },
    pre(){}, post,
    state(){ const k = SC.k, s = SHOTS[k], st = F[k].f.contentWindow.RUN.state(); return { t:SC.t, k, id:s.id, st:st && [+st.x.toFixed(2), +st.y.toFixed(2), +st.w.toFixed(2), +st.h.toFixed(2), st.sig] }; } };
  addEventListener('resize', size); size();
  const load = (f, html) => new Promise(res => { f.addEventListener('load', () => f.contentWindow.RUN.ready().then(res), { once:true }); f.srcdoc = html; });
  Promise.all(SHOTS.map((s, i) => load(F[i].f, doc(s)))).then(() => {
    SHOTS.forEach((s, i) => { F[i].bg = getComputedStyle(F[i].f.contentDocument.documentElement).getPropertyValue('--dm-page').trim() || '#f7f7f7'; });
    SC.ready = true;
    if (!MANUAL) SC.go();
  });
})();
</script>
</body>
</html>
`;
const OUT = process.env.OUT || path.join(__dirname, 'index.html');
fs.writeFileSync(OUT, page);
const FILM = SHOTS.reduce((a, s) => a + Math.round(Math.round(s.L * FPS) / s.speed), 0) / FPS;
console.log('wrote', OUT, (page.length / 1024).toFixed(0) + ' KB', 'T', T, 'frames', N, 'film:', FILM.toFixed(2) + ' s');
SHOTS.forEach(s => console.log(`${String(s.k + 1).padStart(2)} ${s.id.padEnd(20)} ${s.look} at ${s.a.toFixed(2)} S0 ${s.S0} L ${s.L} zoom ${s.dsf.toFixed(3)} (${s.vw}x${s.vh}) ${s.dir}`));
