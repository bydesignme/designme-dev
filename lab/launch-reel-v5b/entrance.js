/* The showcase entrance of launch reel v5: the in-shot "resolve" measured from the reference reel the owner pointed at
   (motion-spec.md §2.11, measured frame by frame at 60 fps). It runs inside a component's own document and animates the
   component's real parts (its head, rows, bars, buttons) in reading order; it adds nothing to the component and changes none
   of its rules or its story, which keeps playing underneath.

   What the reference does to each part of a screen, and what this does to each part of a component:
   - a slide in from the right, 46 px on a 496 px wide screen (9.3% of the width), 0 to place in 853 ms on
     cubic-bezier(.26,.23,.04,1);
   - a fade 0 to 1 in 1000 ms on cubic-bezier(.24,.19,.57,.86) (close to linear), starting 180 ms before its slide;
   - no blur (the reference's blur fits are 0 on every part and frame);
   - parts follow each other 88 ms apart (5.3 frames), top to bottom, left to right on one line;
   - the cut lands in the middle of it: the first part's slide began 352 ms (4 parts) before the shot's first frame, so the
     head is already 40 to 60% in on that frame and the last parts are still finishing at the next cut.
   As the reference's screen edge does, the card's edge clips what slides in: while a part is still out to the right of
   the card (or of the root, when the root is no card), the part is clipped there (a clip-path inset that follows the slide),
   so nothing shows outside its card.
   The slide and the fade are Web Animations with composite "add" on the `translate` and `filter` properties, so they stack
   on top of whatever the component itself animates (its own transforms, opacity and filters keep working) and leave no
   trace once they end.

   Use: DMEntrance.play(rootElement[, options]) at the shot's first frame; it returns { parts, anims }.
   DMEntrance.parts(rootElement) lists the parts it would animate. Options override SPEC (e.g. { dir: -1 } for image cards,
   which the reference slides in from the left). Lab only; nothing ships from here. */
(function (w) {
  const SPEC = {
    stagger: 88,                          // ms between parts in reading order
    lead: 352,                            // the first part's slide starts this long before the call (the cut)
    slide: 46 / 496,                      // slide distance, as a share of the root's width
    slideMs: 853, slideEase: 'cubic-bezier(.26,.23,.04,1)',
    fadeMs: 1000, fadeEase: 'cubic-bezier(.24,.19,.57,.86)', fadeLead: 180,
    dir: 1,                               // 1: from the right (text, rows); -1: from the left (image cards)
    rowMax: 64,                           // a block taller than this (CSS px) with 2+ visible children is split into them
    maxDepth: 4,
  };
  const SKIP = '.hand, .tip, script, style, template, link, .sr-only, .visually-hidden';
  const shown = el => {
    if (el.matches(SKIP)) return false;
    const r = el.getBoundingClientRect();
    if (r.width < 1 || r.height < 1) return false;
    const cs = getComputedStyle(el);
    return cs.display !== 'none' && cs.visibility !== 'hidden' && +cs.opacity > 0.01;
  };
  // the parts: walk down from the root; a tall block of two or more visible children is a list or a group, so its children
  // are the parts; anything else (a row, a head, a bar, a button, an svg) is one part
  function parts(root, opt) {
    const o = Object.assign({}, SPEC, opt || {}), out = [];
    const walk = (el, depth) => {
      for (const c of el.children) {
        if (!shown(c)) continue;
        const kids = [...c.children].filter(shown);
        const split = depth < o.maxDepth && !(c instanceof SVGElement) && kids.length >= 2 && c.getBoundingClientRect().height > o.rowMax;
        if (split) walk(c, depth + 1); else out.push(c);
      }
    };
    walk(root, 0);
    const at = new Map(out.map(e => [e, e.getBoundingClientRect()]));
    return out.sort((a, b) => { const A = at.get(a), B = at.get(b); return Math.abs(A.top - B.top) > 6 ? A.top - B.top : A.left - B.left; });
  }
  const bez = (x1, y1, x2, y2) => t => {
    if (t <= 0) return 0; if (t >= 1) return 1;
    let lo = 0, hi = 1, m = t;
    for (let i = 0; i < 40; i++) { m = (lo + hi) / 2; const x = 3 * (1 - m) * (1 - m) * m * x1 + 3 * (1 - m) * m * m * x2 + m * m * m; if (x < t) lo = m; else hi = m; }
    return 3 * (1 - m) * (1 - m) * m * y1 + 3 * (1 - m) * m * m * y2 + m * m * m;
  };
  const curve = e => { const m = /cubic-bezier\(([^)]*)\)/.exec(e); return m ? bez(...m[1].split(',').map(Number)) : (t => t); };
  // the edge that clips a part: its outermost card (an ancestor drawn with a fill or a border) up to the root, else the root
  const filled = a => { const cs = getComputedStyle(a); return (cs.backgroundColor !== 'rgba(0, 0, 0, 0)' && cs.backgroundColor !== 'transparent') || parseFloat(cs.borderRightWidth) > 0; };
  const edgeOf = (el, root) => {
    let card = null;
    for (let a = el.parentElement; a && a !== root.parentElement; a = a.parentElement) if (filled(a)) card = a;
    return (card || root).getBoundingClientRect();
  };
  function play(root, opt) {
    const o = Object.assign({}, SPEC, opt || {});
    const list = parts(root, o), dx = o.dir * o.slide * root.getBoundingClientRect().width, anims = [], ease = curve(o.slideEase);
    list.forEach((el, i) => {
      const d = i * o.stagger - o.lead;
      anims.push(el.animate([{ translate: dx.toFixed(2) + 'px 0' }, { translate: '0px 0' }],
        { duration: o.slideMs, delay: d, easing: o.slideEase, fill: 'backwards', composite: 'add' }));
      // the clip at the card's edge, sampled along the slide's own curve (48 steps of ~18 ms)
      const r = el.getBoundingClientRect(), E = edgeOf(el, root), cs = getComputedStyle(el);
      if (cs.clipPath === 'none') {
        const over = x => o.dir > 0 ? Math.max(0, r.right + x - E.right) : Math.max(0, E.left - (r.left + x));
        if (over(dx) > 0) {
          const K = [];
          for (let j = 0; j <= 48; j++) { const x = dx * (1 - ease(j / 48)), v = over(x).toFixed(2) + 'px';
            K.push({ offset: j / 48, clipPath: o.dir > 0 ? 'inset(-400px ' + v + ' -400px -400px)' : 'inset(-400px -400px -400px ' + v + ')' }); }
          K[K.length - 1].clipPath = 'none';
          anims.push(el.animate(K, { duration: o.slideMs, delay: d, easing: 'linear', fill: 'backwards' }));
        }
      }
      anims.push(el.animate([{ filter: 'opacity(0)' }, { filter: 'opacity(1)' }],
        { duration: o.fadeMs, delay: d - o.fadeLead, easing: o.fadeEase, fill: 'backwards', composite: 'add' }));
    });
    return { parts: list, anims };
  }
  // the push the reference puts on each shot (for the page that frames the component): scale 1 to 1.1745 in 967 ms on
  // cubic-bezier(.34,0,0,1), about the frame's horizontal centre and a point 3.2% of the component's height above its top
  const PUSH = { to: 1.1745, ms: 967, ease: [.34, 0, 0, 1], above: .032 };
  w.DMEntrance = { SPEC, PUSH, parts, play };
})(window);
