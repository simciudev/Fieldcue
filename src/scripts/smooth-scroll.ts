// Smooth wheel scrolling without a library (same idea as Lenis), from the vault note
// "scroll-smooth-wheel". The wheel sets a target; every frame the page moves a share of the
// remaining distance, frame-rate independent. Small deltas (touchpads) stay native.

const LERP = 0.18;
const FRAME = 1000 / 60;
const MIN_DELTA = 40;

const reduced = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
const maxY = () => document.documentElement.scrollHeight - innerHeight;
const clamp = (y: number) => Math.min(Math.max(y, 0), Math.max(maxY(), 0));
const toPx = (e: WheelEvent) =>
  e.deltaMode === 1 ? e.deltaY * 16 : e.deltaMode === 2 ? e.deltaY * innerHeight : e.deltaY;

// Let inner scroll areas (code panels) scroll natively while they still can.
function insideScrollable(target: EventTarget | null, dy: number) {
  for (let n = target instanceof Element ? target : null; n && n !== document.body; n = n.parentElement) {
    if (n.scrollHeight <= n.clientHeight) continue;
    const overflow = getComputedStyle(n).overflowY;
    if (overflow !== "auto" && overflow !== "scroll") continue;
    if (dy > 0 ? n.scrollTop + n.clientHeight < n.scrollHeight - 1 : n.scrollTop > 0) return true;
  }
  return false;
}

export function smoothScroll() {
  let target = scrollY;
  let current = scrollY;
  let raf = 0;
  let last = 0;
  let done: (() => void) | null = null;

  const stop = () => {
    cancelAnimationFrame(raf);
    raf = 0;
  };

  const tick = (now: number) => {
    const k = 1 - Math.pow(1 - LERP, (now - last) / FRAME);
    last = now;
    // The page can get shorter mid-glide (a demo card collapsing): never aim past the end,
    // or the next wheel in the other direction would first unwind distance you can't see.
    target = clamp(target);
    current += (target - current) * k;
    if (Math.abs(target - current) < 0.5) {
      current = target;
      scrollTo(0, current);
      raf = 0;
      const cb = done;
      done = null;
      cb?.();
      return;
    }
    scrollTo(0, current);
    raf = requestAnimationFrame(tick);
  };

  const start = () => {
    if (raf) return;
    last = performance.now();
    raf = requestAnimationFrame(tick);
  };

  const onWheel = (e: WheelEvent) => {
    if (e.ctrlKey || e.defaultPrevented || reduced() || document.querySelector('[role="dialog"], dialog[open]')) return;
    const dy = toPx(e);
    if (Math.abs(dy) < MIN_DELTA) return;
    // While the page is gliding, a code panel sliding under the cursor must not catch the wheel.
    if (!raf && insideScrollable(e.target, dy)) return;
    e.preventDefault();
    if (!raf) current = target = scrollY;
    target = clamp(target + dy);
    start();
  };

  // Keyboard, scrollbar or anchors moved the page: follow it.
  const onScroll = () => {
    if (!raf) current = target = scrollY;
  };

  addEventListener("wheel", onWheel, { passive: false });
  addEventListener("scroll", onScroll, { passive: true });

  return {
    scrollTo(y: number, cb?: () => void) {
      done = null;
      target = clamp(y);
      if (reduced()) {
        stop();
        scrollTo(0, target);
        cb?.();
        return;
      }
      if (!raf) current = scrollY;
      done = cb ?? null;
      start();
    },
    destroy() {
      stop();
      removeEventListener("wheel", onWheel);
      removeEventListener("scroll", onScroll);
    },
  };
}
