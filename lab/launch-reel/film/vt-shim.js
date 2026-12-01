// Virtual-time shim: one clock for the top page and its same-origin frames. Time only moves when __vt.step(ms) is called.
(() => {
  if (window.__vt) return;
  let host = null;
  try { if (window.parent !== window && window.parent.__vt) host = window.parent.__vt; } catch (e) {}
  const realDateNow = Date.now.bind(Date);
  let vt = host;
  if (!vt) {
    const base = realDateNow();
    const S = { now: 0, timers: new Map(), rafs: new Map(), id: 1, docs: new Set(), seen: new WeakMap() };
    const runTimersUpTo = target => {
      for (;;) {
        let best = null;
        for (const [id, t] of S.timers) if (t.due <= target && (!best || t.due < best[1].due || (t.due === best[1].due && id < best[0]))) best = [id, t];
        if (!best) break;
        const [id, t] = best;
        S.now = Math.max(S.now, t.due);
        if (t.every != null) t.due = S.now + Math.max(1, t.every); else S.timers.delete(id);
        try { typeof t.fn === 'function' ? t.fn(...t.args) : null; } catch (e) { console.error('[vt timer]', e); }
      }
      S.now = target;
    };
    const syncAnimations = () => {
      for (const d of S.docs) {
        let list = [];
        try { list = d.getAnimations(); } catch (e) { continue; }
        for (const a of list) {
          let r = S.seen.get(a);
          if (!r) { r = { t0: S.now, done: false }; S.seen.set(a, r); }
          if (r.done) continue;
          const local = (S.now - r.t0) * (a.playbackRate || 1);
          let end = Infinity;
          try { end = a.effect ? a.effect.getComputedTiming().endTime : 0; } catch (e) {}
          if (local >= end) { r.done = true; try { a.finish(); } catch (e) { try { a.pause(); a.currentTime = end; } catch (_) {} } }
          else { try { if (a.playState !== 'paused') a.pause(); a.currentTime = local; } catch (e) {} }
        }
      }
    };
    vt = {
      S,
      now: () => S.now,
      dateNow: () => base + S.now,
      setTimeout: (fn, ms, args) => { const id = S.id++; S.timers.set(id, { due: S.now + Math.max(0, +ms || 0), fn, args }); return id; },
      setInterval: (fn, ms, args) => { const id = S.id++; S.timers.set(id, { due: S.now + Math.max(1, +ms || 0), fn, args, every: +ms || 0 }); return id; },
      clear: id => S.timers.delete(id),
      raf: fn => { const id = S.id++; S.rafs.set(id, fn); return id; },
      caf: id => S.rafs.delete(id),
      addDoc: d => S.docs.add(d),
      // one frame: timers up to the frame time, then the frame's rAF callbacks, then every animation set to the clock
      step(ms) {
        runTimersUpTo(S.now + ms);
        const cbs = [...S.rafs.entries()]; S.rafs.clear();
        for (const [, fn] of cbs) { try { fn(S.now); } catch (e) { console.error('[vt raf]', e); } }
        runTimersUpTo(S.now);                 // zero-delay timers queued by the rAF callbacks
        syncAnimations();
        return S.now;
      },
      sync: () => syncAnimations(),
    };
  }
  window.__vt = vt;
  // the browser's own frame, to let a real rendering run (ResizeObservers deliver there) before the showcase layer draws
  if (!window.__realRAF) window.__realRAF = window.requestAnimationFrame.bind(window);
  vt.addDoc(document);
  performance.now = () => vt.now();
  Date.now = () => vt.dateNow();
  window.setTimeout = (fn, ms, ...args) => vt.setTimeout(fn, ms, args);
  window.setInterval = (fn, ms, ...args) => vt.setInterval(fn, ms, args);
  window.clearTimeout = id => vt.clear(id);
  window.clearInterval = id => vt.clear(id);
  window.requestAnimationFrame = fn => vt.raf(fn);
  window.cancelAnimationFrame = id => vt.caf(id);
})();
