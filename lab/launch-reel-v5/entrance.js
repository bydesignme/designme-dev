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
   As the reference's screen edge does, the card's edge clips what slides in: the card (the part's outermost ancestor drawn
   with a fill or a border, up to the root) clips its content at its own drawn edge, rounded corners included, from the call
   until the last of its parts has finished sliding, and not a frame longer. The clip is the card's own `overflow: clip`
   (`overflow-clip-margin: padding-box`, the inside of its border), put on by a Web Animation, so it follows the card's real
   box and corner shape on every frame, however the component grows, shrinks or re-centres meanwhile. It also stands in for a
   card's own clip that reaches past its edge (grow()'s `.growing`, 6 px out) while the card's parts slide. A part with no
   card round it (it is a card itself, or it sits on the page) is not clipped at all. Nothing else clips a part on its way
   in: a box between a part and its card that clips its content horizontally without scrolling (grow()'s `.growing`) lets
   it through for the slide (`overflow-x: visible`, by a Web Animation, its vertical clip kept), and a box that scrolls
   (overflow hidden, auto or scroll) is never split into parts, so it slides in whole with its content and its own clip. A
   card that scrolls keeps its own clip, which is its edge, and gets none of ours.
   (2 Dec, the owner's "Compactin" in launch reel v5b. Until then each part had a clip-path inset worked out once, at the
   call, from the part's box and its card's box. The part's box was read after its slide had been started, so it already
   carried the slide's offset at that moment (up to the whole 9.3%): the inset stayed that much too deep all slide long,
   cutting the right end off parts inside their card ("60.C", "Compactin") until the slide's last few ms; and a box read
   once could not follow a card that moves or changes size during the shot.)
   The slide and the fade are Web Animations with composite "add" on the `translate` and `filter` properties, so they stack
   on top of whatever the component itself animates (its own transforms, opacity and filters keep working) and leave no
   trace once they end. Every animation of ours has the id "dm-entrance"; DMEntrance.last keeps the last call's parts and
   cards (the capture kit's checks read them).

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
  // are the parts (unless it scrolls); anything else (a row, a head, a bar, a button, an svg) is one part
  function parts(root, opt) {
    const o = Object.assign({}, SPEC, opt || {}), out = [];
    const walk = (el, depth) => {
      for (const c of el.children) {
        if (!shown(c)) continue;
        const kids = [...c.children].filter(shown);
        const ov = getComputedStyle(c), scrolls = /hidden|auto|scroll/.test(ov.overflowX + ' ' + ov.overflowY);
        const split = depth < o.maxDepth && !(c instanceof SVGElement) && !scrolls && kids.length >= 2 && c.getBoundingClientRect().height > o.rowMax;
        if (split) walk(c, depth + 1); else out.push(c);
      }
    };
    walk(root, 0);
    const at = new Map(out.map(e => [e, e.getBoundingClientRect()]));
    return out.sort((a, b) => { const A = at.get(a), B = at.get(b); return Math.abs(A.top - B.top) > 6 ? A.top - B.top : A.left - B.left; });
  }
  // the card that clips a part: its outermost ancestor drawn with a fill or a border, up to the root; none if there is none
  const filled = a => { const cs = getComputedStyle(a); return (cs.backgroundColor !== 'rgba(0, 0, 0, 0)' && cs.backgroundColor !== 'transparent') || parseFloat(cs.borderRightWidth) > 0; };
  const cardOf = (el, root) => {
    let card = null;
    for (let a = el.parentElement; a && a !== root.parentElement; a = a.parentElement) if (filled(a)) card = a;
    return card;
  };
  const ID = 'dm-entrance';
  function play(root, opt) {
    const o = Object.assign({}, SPEC, opt || {});
    // everything is read before anything moves
    const list = parts(root, o), dx = o.dir * o.slide * root.getBoundingClientRect().width, anims = [];
    const cardsOf = list.map(el => cardOf(el, root)), ends = new Map(), opens = new Map();
    const later = (m, el, t) => m.set(el, Math.max(m.get(el) || 0, t));
    list.forEach((el, i) => {
      const d = i * o.stagger - o.lead, end = d + o.slideMs, card = cardsOf[i], top = card || root;
      anims.push(el.animate([{ translate: dx.toFixed(2) + 'px 0' }, { translate: '0px 0' }],
        { id: ID, duration: o.slideMs, delay: d, easing: o.slideEase, fill: 'backwards', composite: 'add' }));
      anims.push(el.animate([{ filter: 'opacity(0)' }, { filter: 'opacity(1)' }],
        { id: ID, duration: o.fadeMs, delay: d - o.fadeLead, easing: o.fadeEase, fill: 'backwards', composite: 'add' }));
      if (card) later(ends, card, end);
      for (let a = el.parentElement; a && a !== top.parentElement; a = a.parentElement) if (a !== card && getComputedStyle(a).overflowX === 'clip') later(opens, a, end);
    });
    // from the call to the end of the last slide in it: the card's clip at its edge, and the boxes in between open
    ends.forEach((end, card) => {
      const cs = getComputedStyle(card);
      if (end <= 0 || /hidden|auto|scroll/.test(cs.overflowX + ' ' + cs.overflowY)) return;
      const k = { overflow: 'clip', overflowClipMargin: 'padding-box' };
      anims.push(card.animate([k, k], { id: ID, duration: end, easing: 'linear' }));
    });
    opens.forEach((end, el) => { if (end > 0) anims.push(el.animate([{ overflowX: 'visible' }, { overflowX: 'visible' }], { id: ID, duration: end, easing: 'linear' })); });
    w.DMEntrance.last = { root, parts: list, cards: cardsOf, anims };
    return { parts: list, anims };
  }
  // the push the reference puts on each shot (for the page that frames the component): scale 1 to 1.1745 in 967 ms on
  // cubic-bezier(.34,0,0,1), about the frame's horizontal centre and a point 3.2% of the component's height above its top
  const PUSH = { to: 1.1745, ms: 967, ease: [.34, 0, 0, 1], above: .032 };
  w.DMEntrance = { SPEC, PUSH, parts, play, cardOf, last: null };
})(window);
