/* "Loops 20s": the key-frame mocks for the two steady-component videos redone at about 20 s (owner, 1 Dec: the 13.2 s and
   10.6 s loops were "too short, not much happening"). The approved recipe: a beat every 0.6–1.5 s, a busy pointer (hovers
   with tooltips, clicks several things in turn, opens and closes them), a steady camera with 2–3 quicker push-ins (0.8 s in,
   0.8 s out, about 1.3x, each on the item that is acting), and two runs: run 1 in Soft light, a quick blur to Clean dark, a
   different run 2, and a short blur back to the Soft light start.
   Stills only, for the owner to approve before anything is animated.
   Each run is the real install (r/core.json and the component's registry entry) on its own harness page, Soft light or
   Clean dark (data-style and data-theme on the page), on a Playwright virtual clock. Every change made from outside is
   marked OUTSIDE below and listed on the page. The pointer's presses are real clicks on the component's own controls;
   hovers draw the component's own data-tip text the way the core tooltip draws it. The pointer, the tooltips, the camera,
   the blur switches and Agent tree's finishing pulse are this page's layer.
   Themes are set on the root, so each still is its own frame.html (one file, a hash per still) in an iframe.
   Run: node lab/loops-20s/make.js   (SCRATCH=<dir> for the harness pages and logs; PW=<path to playwright>;
        SHEETS=<dir> also screenshots one sheet per video there) */
const fs = require('fs'), path = require('path'), os = require('os');
const { chromium } = require(process.env.PW || 'playwright');
const REPO = path.resolve(__dirname, '../..');
const SCRATCH = process.env.SCRATCH || os.tmpdir();
const reg = id => JSON.parse(fs.readFileSync(`${REPO}/r/${id}.json`, 'utf8')).files;
const part = (id, ext) => reg(id).find(f => f.path.endsWith(ext)).content;
const swapIn = (src, from, to, what) => { const out = src.replace(from, to); if (out === src) throw new Error('patch missed: ' + what); return out; };

/* ---------- Agent tree ---------- */
const AT0 = part('agent-tree', '.js'), AT_HTML = part('agent-tree', '.html').trim();
// both runs: the preview's own story (its pointer reads Design's cost, then presses Approve) goes; this page's pointer
// plays the person instead, with real clicks
const atNoStory = s => swapIn(s, /  \/\/ the preview's story: read how a branch's cost splits[\s\S]*?\n  \}\);\n/, '', 'tree story');
// Run 1, Soft light: the current loop's run (lab/agent-tree-loop), tighter. OUTSIDE: as in that loop, Copy's "Post to Slack"
// step is left out and Copy finishes on "3 blurbs written"; and three of the run's waits are shortened (Brand tokens fails
// 0.4 s sooner, Retry tokens and Copy each finish 0.3 s sooner). The reroute offer is pressed by the pointer (its own
// "Use accent.500" button) instead of timing out
let at1 = atNoStory(AT0);
at1 = swapIn(at1, /\n    \{ id:'cop1'[^\n]*/, '', 'tree cop1');
at1 = swapIn(at1, "{ id:'cop', p:'root', n:'Copy', t:'Rewrite the plan blurbs', ic:'edit', av:'m' },", "{ id:'cop', p:'root', n:'Copy', t:'Rewrite the plan blurbs', ic:'edit', av:'m' }", 'tree comma');
at1 = swapIn(at1, /    const ps = by\('cop1'\);[\s\S]*?set\(by\('cop'\), 'done', '3 blurbs posted'\);/, "    await c.wait(350); set(by('cop'), 'done', '3 blurbs written');", 'tree approval');
at1 = swapIn(at1, "await c.wait(1100);\n    const tk", "await c.wait(700);\n    const tk", 'tree fail wait');
at1 = swapIn(at1, "await c.wait(1200); set(by('des3')", "await c.wait(900); set(by('des3')", 'tree retry wait');
at1 = swapIn(at1, "await c.wait(1200); say(by('cop')", "await c.wait(900); say(by('cop')", 'tree copy wait');
// Run 2, Clean dark: a different run that fans out to three agents at once. OUTSIDE: its data (RUN) and the order of its
// steps are this page's, written with the component's own pieces (arrive, set, say, ask): the same row kinds, marks, apps
// and the same Approve and Hold step the component has for "Post to Slack" (in React: AgentTree's root, title and a node's
// approval). Its title is set on the card's markup
const RUN2 = `const RUN = [
    { id:'root', n:'Orchestrator', t:'Splitting the work', ic:'spark', s:'run' },
    { id:'chg', p:'root', n:'Changelog', t:'Notes from 42 merged PRs', ic:'file-text', av:'b' },
    { id:'chg1', p:'chg', n:'Read the PRs', t:'Reading 12 of 42', app:'github' },
    { id:'chg2', p:'chg', n:'Draft the notes', t:'Grouping by area', ic:'edit' },
    { id:'shot', p:'root', n:'Screenshots', t:'Four new screens', ic:'image', av:'p' },
    { id:'shot1', p:'shot', n:'Export frames', t:'Release v12', app:'figma' },
    { id:'ann', p:'root', n:'Announce', t:'Tell the team', ic:'send', av:'y' },
    { id:'ann1', p:'ann', n:'Post to Slack', t:'Needs your OK', app:'slack', cost:.006, tok:140 }
  ];`;
const STORY2 = `  c.run(async () => {
    await c.wait(300);
    await arrive(by('chg'), 'run'); await arrive(by('shot'), 'run'); await arrive(by('ann'), 'queued'); say(T, '3 agents at work');
    await arrive(by('chg1'), 'run'); await arrive(by('shot1'), 'run'); await arrive(by('chg2'), 'queued');
    await c.wait(300); say(by('chg1'), 'Reading 30 of 42');
    await c.wait(450); set(by('shot1'), 'done', '4 frames exported');
    await c.wait(350); set(by('shot'), 'done', '4 screens in the notes');
    await c.wait(350); set(by('chg1'), 'done', '42 PRs, 9 changes'); set(by('chg2'), 'run', 'Writing 9 items');
    await c.wait(700); set(by('chg2'), 'done', '9 items, 640 words');
    await c.wait(300); set(by('chg'), 'done', 'Notes in Release v12'); set(by('ann'), 'run', 'Sharing the notes');
    const ps = by('ann1'); await arrive(ps, 'wait', 'Needs your OK');
    tell(\`\${ps.n} needs you\`);
    await new Promise(res => {
      const box = ask(ps, [['yes', 'Approve'], ['no', 'Hold']]);
      $('.atr-yes', box).onclick = () => res();
      $('.atr-no', box).onclick = e => { say(ps, 'On hold'); e.currentTarget.remove(); $('.atr-yes', box).focus({ preventScroll:true }); };
      c.auto(2600, () => res());
    });
    set(ps, 'done', 'Posted to #releases');
    await c.wait(350); set(by('ann'), 'done', 'Notes posted');
    await c.wait(300); set(T, 'done', 'Run finished'); ended = performance.now(); paint(); tell('Run finished');
  });
`;
let at2 = atNoStory(AT0);
at2 = swapIn(at2, /const RUN = \[[\s\S]*?\n  \];/, RUN2, 'tree run 2 data');
at2 = swapIn(at2, /  c\.run\(async \(\) => \{\n    await c\.wait\(300\);[\s\S]*?\n  \}\);\n/, STORY2, 'tree run 2 story');
const AT_HTML2 = swapIn(AT_HTML, 'Redesign the pricing page', 'Ship the release notes', 'tree title');

/* ---------- Trace view ---------- */
const TV0 = part('trace-view', '.js'), TV_HTML = part('trace-view', '.html').trim();
// both runs: the preview's story (point at the tag, open the span after the end, close it) goes; this page's pointer plays
// the person, with real clicks on the rows and on the details' own Close
const tvNoStory = s => swapIn(s, /  \/\/ the preview's story[\s\S]*?\n  \}\);\n/, '', 'trace story');
// Run 1, Soft light: the component's own spans, pace and slow flag, untouched
const tv1 = tvNoStory(TV0);
// Run 2, Clean dark: a second run with a retry. OUTSIDE: its spans. Trace view's kinds are Agent, LLM call, Tool call and
// Retrieval only; it has no error or retry kind and no failed state. So the retry is told in the data, with what the
// component has: the first fetch_page runs past the 2 s budget (the component's own amber, hatching and "slow" tag) and
// its output says it timed out; a second Tool call, "fetch_page · retry", follows and returns. Its title is set on the
// card's markup (in React: TraceView's title and spans)
const SPANS2 = `const S = [
    { id:'plan', k:'llm', n:'Plan the steps', s:.04, d:.48, tk:980, lv:0, in:'The question and order #4471', out:'Find the policy, read it, check the dates' },
    { id:'docs', k:'ret', n:'Search the help centre', s:.56, d:.34, tk:720, lv:0, in:'"refund window", top 3', out:'3 articles, best match 0.88' },
    { id:'fetch', k:'tool', n:'fetch_page', s:.94, d:2.2, tk:60, lv:0, in:'GET help.northwind.app/refunds', out:'Timed out after 2.20s' },
    { id:'retry', k:'tool', n:'fetch_page · retry', s:3.18, d:.64, tk:2140, lv:0, in:'GET help.northwind.app/refunds', out:'200 OK, 31 KB' },
    { id:'chk', k:'agent', n:'Checker', s:3.86, d:.6, lv:0, in:'The policy and the order', out:'Inside the 30-day window' },
    { id:'cmp', k:'llm', n:'Compare the dates', s:3.9, d:.52, tk:1460, lv:1, in:'Ordered 12 Nov, policy 30 days', out:'19 days, inside the window' },
    { id:'ans', k:'llm', n:'Final answer', s:4.5, d:.18, tk:420, lv:0, in:'The check', out:'Refund approved for order #4471' }
  ];`;
let tv2 = tvNoStory(TV0);
tv2 = swapIn(tv2, /const S = \[[\s\S]*?\n  \];/, SPANS2, 'trace run 2 spans');
const TV_HTML2 = swapIn(TV_HTML, 'Pricing research', 'Refund check', 'trace title');

const RUNS = {
  at1:{ id:'agent-tree', style:'soft', theme:'light', js:at1, html:AT_HTML, w:440 },
  at2:{ id:'agent-tree', style:'clean', theme:'dark', js:at2, html:AT_HTML2, w:440 },
  tv1:{ id:'trace-view', style:'soft', theme:'light', js:tv1, html:TV_HTML, w:600 },
  tv2:{ id:'trace-view', style:'clean', theme:'dark', js:tv2, html:TV_HTML2, w:600 }
};

/* ---------- what each run does, in its own time (seconds from when it mounts) ---------- */
// clicks are real clicks on the component's own controls; snaps are the stills' states
const ACT = {
  at1:[
    { at:5.45, sel:'.atr-n[data-id="res"]>.atr-b .atr-tg' },          // fold Research's finished branch
    { at:6.75, sel:'.atr-fix' },                                          // press "Use accent.500"
    { at:8.95, sel:'.atr-n[data-id="des"]>.atr-b .atr-nm' }               // select Design: the foot shows its split
  ],
  at2:[
    { at:3.4, sel:'.atr-n[data-id="shot"]>.atr-b .atr-nm' },              // select Screenshots
    { at:6.6, sel:'.atr-yes' }                                            // press Approve
  ],
  tv1:[
    { at:6.35, sel:'.trv-r[data-k="tool"]' },                             // open fetch_page
    { at:7.65, sel:'.trv-r:nth-child(5)' },                               // open Write the summary
    { at:8.55, sel:'.trv-r:nth-child(6)' },                               // open Final answer
    { at:9.25, sel:'.trv-x' }                                             // close the details
  ],
  tv2:[
    { at:5.45, sel:'.trv-r:nth-child(3)' },                               // open the timed-out fetch_page
    { at:6.45, sel:'.trv-r:nth-child(4)' },                               // open the retry
    { at:8.0, sel:'.trv-x' }                                              // close the details
  ]
};
const SNAPS = {
  at1:{ a:.15, b:2.75, d:4.75, g:6.73, i:9.0, j:10.3 },
  at2:{ a:.15, c:3.45, d:4.95, e:6.58, f:7.0, g:7.5 },
  tv1:{ a:.2, b:1.95, d:5.6, e:6.9, f:8.1, g:8.6 },
  tv2:{ a:.2, c:3.3, d:5.5, e:6.5, g:8.8 }
};

/* ---------- the harness: one run per page, its style and theme on the root, the install with no wrapper ---------- */
const SEED = '(function(){var s=7;Math.random=function(){s=(s*16807)%2147483647;return (s-1)/2147483646;};})();';
// a log of what the run shows, by its own clock, for the captions' times
const LOGJS = `(function(){var t0=performance.now(),last='';window.__log=[];function f(){var p=document.querySelector('.panel');if(!p)return;
var s=document.querySelector('.atr')?(document.querySelector('.atr-m').textContent+' | '+[].slice.call(document.querySelectorAll('.atr-n')).filter(function(n){return !n.closest('[hidden]')}).map(function(n){return n.dataset.id+':'+n.dataset.s+':'+(n.querySelector(':scope>.atr-b .atr-sub')||{}).textContent}).join(' ')):
(document.querySelector('.trv-st').textContent+' | '+[].slice.call(document.querySelectorAll('.trv-r')).filter(function(n){return !n.hidden}).map(function(n){return n.querySelector('.trv-nm').textContent+(n.classList.contains('slow')?'*':'')+(n.classList.contains('run')?'~':'')}).join(', '));
if(s!==last){last=s;window.__log.push([((performance.now()-t0)/1000).toFixed(2),s]);}}
new MutationObserver(f).observe(document.body,{subtree:true,childList:true,attributes:true,characterData:true});})();`;
const CSS = id => part('core', 'core.css') + '\n' + part(id, '.css');
const harness = R => `<!doctype html><html lang="en" data-style="${R.style}" data-theme="${R.theme}"><head><meta charset="utf-8"><style>${CSS(R.id)}
body{margin:0;background:var(--dm-page);font-family:var(--dm-sans);font-size:14px;padding:40px}.h{width:${R.w}px}</style></head><body>
<div class="h">${R.html}</div><script>${SEED}\n${part('core', 'core.js')}\n${R.js}\n${LOGJS}</script></body></html>`;

/* ---------- the videos: every still, its time range in the video, its camera, pointer and tooltip ---------- */
// l: the layers ([run, snap] or [run, snap, 'out'|'in'] for a blur switch); z/f: a push-in and its focus; p: where the
// pointer is (press: pressed); tip: the element whose own data-tip shows; pulse: Agent tree's finishing pulse (0–1)
const RES = ['.atr-n[data-id="res"]>.atr-b', '.atr-n[data-id="res1"]>.atr-b'], DES = ['.atr-n[data-id="des2"]>.atr-b', '.atr-n[data-id="des2"]>.atr-b .atr-ask'];
const ANN = ['.atr-n[data-id="ann"]>.atr-b', '.atr-n[data-id="ann1"]>.atr-b'];
const VIDEOS = [
  { id:'agent-tree', name:'Agent tree', len:'20.3 s', W:440,
    lede:'Run 1 (Soft light) is the current loop’s run, tighter, with a busy pointer: it reads two costs’ tooltips, folds Research once it is done, presses the failed step’s own fix and selects Design; it ends on the pulse back up to the orchestrator. A 0.4 s blur to Clean dark, and run 2 fans out to three agents at once; its Post to Slack waits for approval, the pointer presses Approve, and the run posts. The pulse again, then a 0.4 s blur back to the start.',
    outside:'Run 1: the component’s own data and story, with Copy’s “Post to Slack” left out (as in the current loop), three waits shortened by 0.3–0.4 s, and the reroute offer pressed by the pointer instead of timing out. Run 2: its data, title and step order are this page’s (“Ship the release notes”: Changelog, Screenshots, Announce), written with the component’s own row kinds, apps and its own Approve and Hold step. A row’s time has no tooltip in the component; a branch’s cost has one (its split), so the pointer hovers costs. The pulse and ring are this page’s showcase layer.',
    O2:11.5,
    F:[
      { t:'0.0–0.6 s', c:'Soft light. The orchestrator starts alone; Research rises in, working. The loop’s rest.', l:[['at1', 'a']] },
      { t:'0.6–3.2 s', c:'Design, Copy (queued) and each agent’s first step rise in every 0.5 s: “3 agents at work”. The pointer glides in and hovers Design’s cost: its own tooltip splits it, its own and its steps’.', l:[['at1', 'b']], p:'.atr-n[data-id="des"]>.atr-b .atr-c', tip:'.atr-n[data-id="des"]>.atr-b .atr-c' },
      { t:'3.2–5.9 s', c:'Push in 1.3× on Research (in 3.2–4.0, out 5.1–5.9). Hover its cost; “Reading 3 of 5”, “5 of 5”, then Read the pages ticks and Research ticks.', l:[['at1', 'd']], z:1.3, f:RES, p:'.atr-n[data-id="res"]>.atr-b .atr-c', tip:'.atr-n[data-id="res"]>.atr-b .atr-c' },
      { t:'5.4–6.8 s', c:'Click Research’s chevron (5.45): its finished step folds away. Brand tokens fails on “Missing accent.600” (6.1); the pointer presses “Use accent.500” (6.75).', l:[['at1', 'g']], p:'.atr-fix', press:1 },
      { t:'6.8–10.0 s', c:'Retry tokens rises in and ticks (8.15), Design ticks (8.45). Click Design (8.95): selected, the foot shows its split. Copy writes 3 blurbs; Done at 10.0.', l:[['at1', 'i']], p:'.atr-n[data-id="des"]>.atr-b .atr-nm', press:1 },
      { t:'10.0–11.1 s', c:'Finishing moment: a pulse runs back up from each finished step to the orchestrator (10.05–10.75); its mark answers with one ring. Shown mid-way up.', l:[['at1', 'j']], pulse:.55 },
      { t:'11.1–11.5 s', c:'Switch: the finished Soft light run blurs out as the Clean dark start sharpens in.', l:[['at1', 'j', 'out'], ['at2', 'a', 'in']] },
      { t:'11.5–14.9 s', c:'Clean dark, run 2, “Ship the release notes”: Changelog, Screenshots and Announce fan out, then their steps. Click Screenshots (14.9): selected, its split in the foot.', l:[['at2', 'c']], p:'.atr-n[data-id="shot"]>.atr-b .atr-nm', press:1 },
      { t:'14.9–16.9 s', c:'Reading 30 of 42; Export frames and Screenshots tick; the PRs are read and Draft the notes writes. Hover Changelog’s cost: its split.', l:[['at2', 'd']], p:'.atr-n[data-id="chg"]>.atr-b .atr-c', tip:'.atr-n[data-id="chg"]>.atr-b .atr-c' },
      { t:'16.9–18.1 s', c:'Push in 1.3× on Announce (in 16.9–17.7): Post to Slack rises in, “Needs your OK”, with Approve and Hold. The pointer presses Approve (18.1).', l:[['at2', 'e']], z:1.3, f:ANN, p:'.atr-yes', press:1 },
      { t:'18.1–18.9 s', c:'Held: “Posted to #releases” ticks green, Announce ticks, and the run is Done (18.75). Out to 1.0 over 18.4–19.2.', l:[['at2', 'f']], z:1.3, f:ANN },
      { t:'18.9–19.9 s', c:'Finishing moment again: the pulse runs back up each route to the orchestrator, and its mark answers with one ring.', l:[['at2', 'g']], pulse:1 },
      { t:'19.9–20.3 s', c:'The loop: Clean dark blurs out as the Soft light start sharpens in.', l:[['at2', 'g', 'out'], ['at1', 'a', 'in']] }
    ] },
  { id:'trace-view', name:'Trace view', len:'20.0 s', W:600,
    lede:'Run 1 (Soft light) streams in behind the playhead; the pointer reads the kinds’ tooltips, the camera pushes in as fetch_page runs past its budget and is flagged slow, then the pointer opens three spans in turn (the details change in place each time) and closes them. A 0.4 s blur to Clean dark, and run 2 is a second run where the first fetch times out and a retry returns: push in on the pair, open each, and it ends on “Done”.',
    outside:'Run 1: the component’s own spans, pace and slow flag; its preview story is replaced by this page’s pointer, with real clicks on the rows and on Close. Run 2: its spans and title are this page’s. Trace view has no retry or error kind (its kinds are Agent, LLM call, Tool call and Retrieval) and no failed state, so the retry is a second Tool call, “fetch_page · retry”, after a fetch_page that runs past the 2 s budget (slow) and whose output reads “Timed out after 2.20s”. The key has no tooltips; the kind marks on the rows, the slow tag and a slow span’s time do, so the pointer hovers those.',
    O2:10.0,
    F:[
      { t:'0.0–0.7 s', c:'Soft light. The empty trace, “Running”; the playhead starts. The loop’s rest.', l:[['tv1', 'a']] },
      { t:'0.7–4.5 s', c:'Plan the steps, Search saved notes and fetch_page stream in; the key counts each kind. Hover the marks: “Retrieval” (1.9), “Tool call” (3.3).', l:[['tv1', 'b']], p:'.trv-r:nth-child(2) .trv-k', tip:'.trv-r:nth-child(2) .trv-k' },
      { t:'4.5–6.0 s', c:'Push in 1.3× on fetch_page (in 4.5–5.3): past 2 s it turns amber, hatched, “slow” (5.3). Hover the tag: its reason. Out 6.0–6.8.', l:[['tv1', 'd']], z:1.3, f:'.trv-r[data-k="tool"]', p:'.trv-r[data-k="tool"] .tag', tip:'.trv-r[data-k="tool"] .tag' },
      { t:'6.0–7.6 s', c:'Summariser streams. Click fetch_page (6.35): selected, its details open (2.46s, 3,120 tokens, “200 OK, 48 KB, 3 plans”).', l:[['tv1', 'e']], p:'.trv-r[data-k="tool"] .trv-nm', press:1 },
      { t:'7.6–8.5 s', c:'Click Write the summary (7.65): the details change in place (LLM call, 0.94s). The run reaches “Done · 6 spans, 1 slow” (8.0).', l:[['tv1', 'f']], p:'.trv-r:nth-child(5) .trv-nm', press:1 },
      { t:'8.5–9.6 s', c:'Click Final answer (8.55): the details change again. Then Close (9.25): they fold away.', l:[['tv1', 'g']], p:'.trv-r:nth-child(6) .trv-nm', press:1 },
      { t:'9.6–10.0 s', c:'Switch: Soft light blurs out as the Clean dark run sharpens in.', l:[['tv1', 'g', 'out'], ['tv2', 'a', 'in']] },
      { t:'10.0–14.4 s', c:'Clean dark, run 2, “Refund check”: Plan, Search the help centre and fetch_page stream in. Hover the marks: “LLM call” (11.0), “Tool call” (13.3).', l:[['tv2', 'c']], p:'.trv-r:nth-child(3) .trv-k', tip:'.trv-r:nth-child(3) .trv-k' },
      { t:'14.4–15.9 s', c:'Push in 1.3× on fetch_page (in 14.4–15.2): slow at 15.0, ends at 2.20s; the retry starts. Click fetch_page (15.45): “Timed out after 2.20s”.', l:[['tv2', 'd']], z:1.3, f:['.trv-r:nth-child(3)', '.trv-r:nth-child(4)'], p:'.trv-r:nth-child(3) .trv-nm', press:1 },
      { t:'15.9–17.4 s', c:'Held: click the retry (16.45), the details change (0.64s, “200 OK, 31 KB”); Checker starts. Out 16.6–17.4.', l:[['tv2', 'e']], z:1.3, f:['.trv-r:nth-child(3)', '.trv-r:nth-child(4)'], p:'.trv-r:nth-child(4) .trv-nm', press:1 },
      { t:'17.4–19.6 s', c:'Done · 7 spans, 1 slow (17.8). Close (18.0); hover Final answer’s mark (18.7). The end, held.', l:[['tv2', 'g']], p:'.trv-r:nth-child(7) .trv-k', tip:'.trv-r:nth-child(7) .trv-k' },
      { t:'19.6–20.0 s', c:'The loop: Clean dark blurs out as the Soft light start sharpens in.', l:[['tv2', 'g', 'out'], ['tv1', 'a', 'in']] }
    ] }
];

(async () => {
  const browser = await chromium.launch();
  const S = {}, PANEL = {}, LOGS = {};
  const errs = [];
  let sprite = '';
  for (const k in RUNS){
    const R = RUNS[k], HP = path.join(SCRATCH, `loops-20s-${k}.html`); fs.writeFileSync(HP, harness(R));
    const page = await browser.newPage({ viewport:{ width:1200, height:1100 } });
    page.on('pageerror', e => errs.push(k + ': ' + e)); page.on('console', m => { if (m.type() === 'error') errs.push(k + ': ' + m.text()); });
    const T0 = new Date('2026-12-01T10:00:00Z');
    await page.clock.install({ time:T0 });
    await page.clock.pauseAt(new Date(T0.getTime() + 1000));
    await page.goto('file://' + HP);
    const t0 = await page.evaluate(() => performance.now());
    const now = async () => (await page.evaluate(() => performance.now()) - t0) / 1000;
    const to = async t => { let n = await now(); while (n < t - .001){ await page.clock.runFor(Math.max(1, Math.min(16, Math.round((t - n) * 1000)))); n = await now(); } };
    const snap = async () => {
      await page.waitForTimeout(900);
      return page.evaluate(() => {
        const s = document.querySelector('[data-c] .stage-in').cloneNode(true);
        s.querySelectorAll('[data-ph="in"]').forEach(e => e.removeAttribute('data-ph'));
        s.querySelectorAll('[data-drw],[data-sw]').forEach(e => { e.removeAttribute('data-drw'); e.removeAttribute('data-sw'); });
        s.querySelectorAll('[style]').forEach(e => { for (const p of [...e.style]) if (/grow/.test(p)) e.style.removeProperty(p); });
        s.querySelectorAll('.growing,.enter').forEach(e => e.classList.remove('growing', 'enter'));
        s.querySelectorAll('.hand,.atr-gone').forEach(e => e.remove());
        // the card's height mid-grow (grow() eases it to its content): the still shows it at its content's height
        s.querySelectorAll('.panel').forEach(e => ['height', 'min-height', 'max-height', 'overflow'].forEach(k => e.style.removeProperty(k)));
        const p = document.querySelector('[data-c] .panel');
        return { html:s.innerHTML, w:p.offsetWidth, h:p.offsetHeight };
      });
    };
    const jobs = [];
    for (const a of ACT[k]) jobs.push({ ...a, click:true });
    for (const f in SNAPS[k]) jobs.push({ at:SNAPS[k][f], f });
    jobs.sort((a, b) => a.at - b.at || (a.click ? -1 : 1));
    S[k] = {}; PANEL[k] = {};
    for (const j of jobs){
      await to(j.at);
      if (j.click){ const ok = await page.evaluate(sel => { const e = document.querySelector('[data-c] ' + sel); if (!e) return false; e.click(); return true; }, j.sel); if (!ok) errs.push(`${k}: no ${j.sel} at ${j.at}`); continue; }
      const r = await snap(); S[k][j.f] = r.html; PANEL[k][j.f] = [r.w, r.h];
    }
    await to(Math.max(...Object.values(SNAPS[k])) + 3);
    LOGS[k] = await page.evaluate(() => window.__log);
    if (!sprite) sprite = await page.evaluate(() => document.getElementById('i-check').parentNode.outerHTML);
    await page.close();
  }
  fs.writeFileSync(path.join(SCRATCH, 'loops-20s-log.txt'), Object.entries(LOGS).map(([k, l]) => '## ' + k + '\n' + l.map(x => x.join('  ')).join('\n')).join('\n\n'));
  if (errs.length){ console.error(errs.join('\n')); process.exit(1); }

  /* ---------- frame.html: one still per hash (#video/frame/layer), its style and theme on the root ---------- */
  const STILLS = {};
  VIDEOS.forEach(V => {
    // one base scale per video, from its largest state, so the camera is still: the largest at most 840px across in the
    // 1080 frame, never above 1.7, and a push-in keeps the whole card 48px inside the frame (nothing is cut off)
    let W = 0, H = 0; V.F.forEach(F => F.l.forEach(([r, s]) => { W = Math.max(W, PANEL[r][s][0]); H = Math.max(H, PANEL[r][s][1]); }));
    const Z = Math.max(...V.F.map(F => F.z || 1)); V.B = Math.min(1.7, 840 / W, 840 / H, 984 / (Z * W), 984 / (Z * H));
    STILLS[V.id] = V.F.map(F => ({ B:V.B, W:V.W, z:F.z, f:F.f ? [].concat(F.f) : null, p:F.p, press:F.press, tip:F.tip, pulse:F.pulse,
      l:F.l.map(([r, s]) => ({ style:RUNS[r].style, theme:RUNS[r].theme, c:RUNS[r].id, wide:RUNS[r].w > 440, html:S[r][s] })) }));
  });
  const frame = `<!doctype html>
<html lang="en" data-style="soft" data-theme="light">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex, nofollow">
<title>Loops 20s still · Designme.dev lab</title>
<!-- 1 Dec: one still of the 20 s loops (lab/loops-20s/index.html shows them all, each in an iframe of this page, because
     the style and theme are set on the root). Written by make.js beside this page: edit that, not this -->
<style>
@font-face{font-family:"Inter";font-weight:400;font-display:block;src:url(../../fonts/inter-latin-400-normal.woff2) format("woff2")}
@font-face{font-family:"Inter";font-weight:500;font-display:block;src:url(../../fonts/inter-latin-500-normal.woff2) format("woff2")}
@font-face{font-family:"Inter";font-weight:600;font-display:block;src:url(../../fonts/inter-latin-600-normal.woff2) format("woff2")}
${part('core', 'core.css')}
${part('agent-tree', '.css')}
${part('trace-view', '.css')}
/* the still: a 1080x1080 stage scaled to the window, on the plain background of its theme */
html,body{margin:0;height:100%;overflow:hidden}
body{background:#ebebeb;font-family:var(--dm-sans);font-size:14px;color:var(--dm-fg)}
:root[data-theme="dark"] body{background:var(--dm-page)}
.kf-v{position:absolute;left:0;top:0;width:1080px;height:1080px;transform-origin:0 0}
.kf-cam{position:absolute;inset:0;transform-origin:0 0}
.kf-c{position:absolute;left:50%;top:50%;width:440px;transform:translate(-50%,-50%)}
.kf-c.w{width:600px}
.kf-c>[data-c]{width:100%}
.kf-c>[data-c]>.stage-in{max-width:none}
/* the pointer: the lab's arrow, pressed at .87 */
.kf-ptr{position:absolute;width:20px;height:24px;fill:#111;stroke:#fff;stroke-width:1.4;stroke-linejoin:round;transform-origin:2px 1.5px;filter:drop-shadow(0 1px 2px rgba(0,0,0,.25))}
.kf-ptr.down{transform:scale(.87)}
/* the core's own tooltip, drawn in the component's space at the component's scale */
.kf-tip.tip{position:absolute;opacity:1;transform:none;filter:none;transition:none;white-space:nowrap}
/* Agent tree's finishing moment, a showcase-only layer: the component's own band runs back up each route to the
   orchestrator, and its mark answers with one neutral ring */
.kf-cam[data-pulse] .atr-bd path{stroke-width:2}
.kf-ring{position:absolute;border-radius:50%;border:1.5px solid var(--dm-line-strong);opacity:.45;pointer-events:none}
/* stills: once the entrances (replayed by the markup) are over, nothing moves */
.still *{animation-play-state:paused!important}
</style>
</head>
<body>
${sprite}
<div class="kf-v" id="v"><div class="kf-cam" id="cam"></div></div>
<script>
var STILLS = ${JSON.stringify(STILLS)};
(function(){
  var NS = 'http://www.w3.org/2000/svg', h = location.hash.slice(1).split('/'), F = STILLS[h[0]][+h[1]], L = F.l[+(h[2] || 0)];
  var root = document.documentElement, cam = document.getElementById('cam'), v = document.getElementById('v');
  root.dataset.style = L.style; root.dataset.theme = L.theme;
  cam.innerHTML = '<div class="kf-c' + (L.wide ? ' w' : '') + '"><div class="card' + (L.wide ? ' wide' : '') + '" data-c="' + L.c + '"><div class="stage-in">' + L.html + '</div></div></div>';
  if (F.pulse) cam.dataset.pulse = F.pulse;
  var only = F.l.length > 1;
  function rectIn(el){ var a = cam.getBoundingClientRect(), b = el.getBoundingClientRect(); return { x:b.left - a.left, y:b.top - a.top, w:b.width, h:b.height }; }
  function mk(t, a){ var e = document.createElementNS(NS, t); for (var k in a) e.setAttribute(k, a[k]); return e; }
  // the pulse: the routes from the orchestrator to each finished step (a dimmed failed step is left out), drawn as the
  // band draws them, every band's front the same distance from the orchestrator, so they meet on the shared lines
  function pulse(u){
    var tree = cam.querySelector('.atr-tree'), svg = tree.querySelector('.atr-ln'), tb = tree.getBoundingClientRect(), sc = tb.width / tree.offsetWidth;
    var R = parseFloat(getComputedStyle(tree.closest('.atr')).getPropertyValue('--dm-atr-r')) || 8;
    var rows = [].slice.call(tree.querySelectorAll('.atr-n')).filter(function(n){ return !n.closest('[hidden]') && !n.hasAttribute('data-dim') && !n.closest('.shut'); });
    var at = function(n){ var b = n.querySelector(':scope>.atr-b .atr-g').getBoundingClientRect(); return { x:(b.left + b.width / 2 - tb.left) / sc, y:(b.top + b.height / 2 - tb.top) / sc, r:b.width / sc / 2 }; };
    var leaves = rows.filter(function(n){ return !rows.some(function(k){ return k !== n && k.parentElement.closest('.atr-n') === n; }); });
    var top = rows[0], o = at(top), BAND = 210, CORE = .541, paths = [];
    leaves.forEach(function(leaf){
      var chain = []; for (var n = leaf; n && n !== top; n = n.parentElement.closest('.atr-n')) chain.unshift(n);
      var d = 'M' + o.x + ' ' + (o.y + o.r - 1), px = o.x;
      chain.forEach(function(n){ var p = at(n); d += 'L' + px + ' ' + (p.y - R) + 'Q' + px + ' ' + p.y + ' ' + (px + R) + ' ' + p.y + 'L' + p.x + ' ' + p.y; px = p.x; });
      var path = mk('path', { d:d }); svg.appendChild(path); paths.push(path);
    });
    var far = Math.max.apply(null, paths.map(function(p){ return p.getTotalLength(); })), front = (far + 20) * (1 - u) - BAND * (1 - CORE) * u;
    var defs = svg.querySelector('defs') || svg.insertBefore(mk('defs', {}), svg.firstChild), g = mk('g', { class:'atr-bd' }); svg.appendChild(g);
    paths.forEach(function(p, i){
      var len = p.getTotalLength(); p.remove(); if (front > len) return;
      var s = Math.max(-BAND, front), gid = 'pl' + i, gr = mk('linearGradient', { id:gid, gradientUnits:'userSpaceOnUse' });
      [[1, 'l0'], [.781, 'l2'], [CORE, 'c'], [.19, 'l1'], [0, 'l0']].forEach(function(st){ gr.appendChild(mk('stop', { class:st[1], offset:1 - st[0] })); });
      var a = p.getPointAtLength(Math.max(0, s)), b = p.getPointAtLength(Math.min(len, s + BAND));
      gr.setAttribute('x1', a.x); gr.setAttribute('y1', a.y + (a.y === b.y && a.x === b.x ? .01 : 0)); gr.setAttribute('x2', b.x + (a.x === b.x ? .01 : 0)); gr.setAttribute('y2', b.y + (a.y === b.y ? .01 : 0));
      defs.appendChild(gr);
      var q = mk('path', { d:p.getAttribute('d'), stroke:'url(#' + gid + ')' }); q.style.strokeDasharray = BAND + ' ' + (len + BAND * 2); q.style.strokeDashoffset = -s; g.appendChild(q);
    });
    if (u >= 1){ var m = rectIn(top.querySelector(':scope>.atr-b .atr-g')), ring = document.createElement('i'), k = 1.9;
      ring.className = 'kf-ring'; ring.style.left = (m.x + m.w / 2 - m.w * k / 2) + 'px'; ring.style.top = (m.y + m.h / 2 - m.h * k / 2) + 'px'; ring.style.width = ring.style.height = (m.w * k) + 'px'; cam.appendChild(ring); }
  }
  function place(){
    v.style.transform = 'none'; cam.style.transform = 'none';
    var z = F.z || 1, fx = 540, fy = 540, fr = null;
    if (F.pulse) pulse(F.pulse);
    if (F.f){ var x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
      F.f.forEach(function(s){ var r = rectIn(cam.querySelector(s)); x0 = Math.min(x0, r.x); y0 = Math.min(y0, r.y); x1 = Math.max(x1, r.x + r.w); y1 = Math.max(y1, r.y + r.h); });
      fx = (x0 + x1) / 2; fy = (y0 + y1) / 2; fr = { x0:x0, y0:y0, x1:x1, y1:y1 }; }
    // the tooltip, from the trigger's own data-tip, above it as the core places it (8px off), inside the card's width
    if (F.tip && !only){ var te = cam.querySelector(F.tip), tr = rectIn(te), tp = document.createElement('div'), pr = rectIn(cam.querySelector('.panel'));
      tp.className = 'tip show kf-tip'; tp.textContent = te.dataset.tip; cam.appendChild(tp);
      var tx = tr.x + tr.w / 2 - tp.offsetWidth / 2; tx = Math.max(pr.x + 8, Math.min(pr.x + pr.w - tp.offsetWidth - 8, tx));
      tp.style.left = tx + 'px'; tp.style.top = (tr.y - tp.offsetHeight - 8) + 'px'; }
    if (F.p && !only){ var pe = cam.querySelector(F.p), t = rectIn(pe), ptr = mk('svg', { class:'kf-ptr' + (F.press ? ' down' : ''), viewBox:'0 0 20 24', 'aria-hidden':'true' });
      ptr.appendChild(mk('path', { d:'M2 1.5v18.2l4.6-4.4 3 7 3.1-1.3-3-6.9h6.4z' })); cam.appendChild(ptr);
      ptr.style.left = (t.x + Math.min(t.w, 60) * .6 - 2) + 'px'; ptr.style.top = (t.y + t.h * .5 - 1.5) + 'px'; }
    var c = cam.querySelector('.panel'), r = rectIn(c);
    // a push-in brings its focus halfway to the card's centre; the card is kept 48px inside the frame
    if (fr){ fx = (fx + r.x + r.w / 2) / 2; fy = (fy + r.y + r.h / 2) / 2; }
    var S = F.B * z, tx = 540 - S * fx, ty = 540 - S * fy, M = 48;
    if (!fr){ tx = 540 - S * (r.x + r.w / 2); ty = 540 - S * (r.y + r.h / 2); }
    if (r.w * S <= 1080 - 2 * M) tx = Math.min(Math.max(tx, M - S * r.x), 1080 - M - S * (r.x + r.w));
    else if (fr) tx = Math.min(Math.max(tx, 1080 - M - S * fr.x1), M - S * fr.x0);
    if (r.h * S <= 1080 - 2 * M) ty = Math.min(Math.max(ty, M - S * r.y), 1080 - M - S * (r.y + r.h));
    else if (fr) ty = Math.min(Math.max(ty, 1080 - M - S * fr.y1), M - S * fr.y0);
    cam.style.transform = 'translate(' + tx + 'px,' + ty + 'px) scale(' + S + ')';
    fit();
  }
  function fit(){ var k = Math.min(innerWidth, innerHeight) / 1080; v.style.transform = 'scale(' + k + ')'; }
  (document.fonts ? document.fonts.ready : Promise.resolve()).then(function(){ place(); setTimeout(function(){ document.body.classList.add('still'); document.body.dataset.ready = '1'; }, 1600); });
  addEventListener('resize', fit);
})();
</script>
</body>
</html>
`;
  fs.writeFileSync(path.join(__dirname, 'frame.html'), frame);

  /* ---------- index.html: the sheets ---------- */
  const fig = (V, F, i) => {
    const layers = F.l.length > 1
      ? `<iframe class="lyr in" src="frame.html#${V.id}/${i}/1" title="" tabindex="-1"></iframe><iframe class="lyr out" src="frame.html#${V.id}/${i}/0" title="" tabindex="-1"></iframe>`
      : `<iframe src="frame.html#${V.id}/${i}" title="${V.name}, still ${i + 1}" tabindex="-1"></iframe>`;
    const look = F.l.length > 1 ? 'switch' : RUNS[F.l[0][0]].style === 'clean' ? 'Clean dark' : 'Soft light';
    return `<figure class="kf"><div class="kf-sq">${layers}</div>
<figcaption><span class="kf-n">${i + 1}</span><span class="kf-t">${F.t}${F.z ? ` · ${F.z}×` : ''} · ${look}</span><span class="kf-d">${F.c}</span></figcaption></figure>`;
  };
  const sec = V => `<section class="loop" id="${V.id}"><header class="lab-h"><b>${V.name}</b><span class="muted">Square loop, about ${V.len}: run 1 Soft light, run 2 Clean dark (from ${V.O2.toFixed(1)} s), steady camera</span><p>${V.lede}</p><p class="out">${V.outside}</p></header>
<div class="grid">
${V.F.map((F, i) => fig(V, F, i)).join('\n')}
</div></section>`;
  const index = `<!doctype html>
<html lang="en" data-style="soft" data-theme="light">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex, nofollow">
<title>Loops 20s · Designme.dev lab</title>
<link rel="icon" href="../../favicon.svg" type="image/svg+xml">
<!-- 1 Dec: "Loops 20s", the key-frame mocks for redoing the Agent tree and Trace view square loops at about 20 s, with a busy
     pointer, 2–3 quicker push-ins and two runs (Soft light, then Clean dark). Stills only, for the owner to approve before
     anything is animated. Each still is frame.html in an iframe (the style and theme are on its root). Written by make.js
     beside this page: edit that, not this -->
<style>
@font-face{font-family:"Inter";font-weight:400;font-display:swap;src:url(../../fonts/inter-latin-400-normal.woff2) format("woff2")}
@font-face{font-family:"Inter";font-weight:500;font-display:swap;src:url(../../fonts/inter-latin-500-normal.woff2) format("woff2")}
:root{--page:#f7f7f7;--fg:#171717;--fg2:#404040;--muted:#666}
@media (prefers-color-scheme:dark){:root:not([data-theme="light"]){--page:#111;--fg:#ededed;--fg2:#c8c8c8;--muted:#a0a0a0}}
html,body{margin:0}
body{background:var(--page);color:var(--fg);font-family:Inter,system-ui,sans-serif;font-size:14px}
.loop{max-width:1560px;margin:0 auto;padding:24px 16px 40px}
.lab-h{display:flex;flex-direction:column;gap:4px;margin-bottom:16px}
.lab-h b{font-weight:500}
.lab-h .muted{color:var(--muted);font-size:13px}
.lab-h p{margin:0;color:var(--fg2);font-size:13px;max-width:880px;line-height:1.5}
.lab-h p.out{color:var(--muted)}
.grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:24px 16px}
@media (max-width:1100px){.grid{grid-template-columns:repeat(2,minmax(0,1fr))}}
@media (max-width:640px){.grid{grid-template-columns:minmax(0,1fr)}}
.kf{margin:0;min-width:0;display:flex;flex-direction:column;gap:8px}
.kf-sq{position:relative;width:100%;aspect-ratio:1;overflow:hidden;border-radius:8px;background:#ebebeb}
.kf-sq iframe{position:absolute;inset:0;width:100%;height:100%;border:0;display:block;pointer-events:none}
/* the blur switch, halfway: the outgoing run blurred and fading over the incoming one sharpening in the same place */
.kf-sq .lyr.out{filter:blur(10px);opacity:.16}
.kf-sq .lyr.in{filter:blur(1px)}
figcaption{display:grid;grid-template-columns:auto 1fr;gap:2px 8px;font-size:13px;line-height:1.45;color:var(--fg2)}
.kf-n{grid-row:span 2;font-weight:500;color:var(--fg);font-variant-numeric:tabular-nums}
.kf-t{font-weight:500;color:var(--fg);font-variant-numeric:tabular-nums}
</style>
</head>
<body>
${VIDEOS.map(sec).join('\n')}
</body>
</html>
`;
  fs.writeFileSync(path.join(__dirname, 'index.html'), index);
  console.log('wrote', path.join(__dirname, 'index.html'), 'and frame.html', (frame.length / 1024).toFixed(0) + ' KB', VIDEOS.map(V => V.id + ' B=' + V.B.toFixed(3)).join(' '));

  /* ---------- the sheets: one per video, 3 across, at 2x ---------- */
  if (process.env.SHEETS){
    fs.mkdirSync(process.env.SHEETS, { recursive:true });
    const page = await browser.newPage({ viewport:{ width:1560, height:1200 }, deviceScaleFactor:2 });
    await page.goto('file://' + path.join(__dirname, 'index.html'));
    // (file:// frames are their own origins: each is asked through Playwright, not through contentDocument)
    // (a frame off screen is not painted: the window is made as tall as the page)
    await page.setViewportSize({ width:1560, height:await page.evaluate(() => document.documentElement.scrollHeight) });
    await page.waitForLoadState('load');
    for (const f of page.frames().slice(1)) await f.waitForFunction(() => document.body && document.body.dataset.ready === '1', null, { timeout:30000 });
    await page.waitForTimeout(800);
    for (const V of VIDEOS) await page.locator('#' + V.id).screenshot({ path:path.join(process.env.SHEETS, V.id + '.png') });
    await page.close();
  }
  await browser.close();
})().catch(e => { console.error(e); process.exit(1); });
