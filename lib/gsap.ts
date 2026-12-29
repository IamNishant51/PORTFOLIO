import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger, SplitText);
  ScrollTrigger.config({ ignoreMobileResize: true });
}

const PAGE_VISIBLE = "page:visible";

/** The preloader or page transition is hiding the page (layout.tsx sets this on first load). */
export function coverPage(): void {
  document.documentElement.dataset.covered = "1";
}

export function uncoverPage(): void {
  delete document.documentElement.dataset.covered;
  window.dispatchEvent(new Event(PAGE_VISIBLE));
}

/** Runs `start` now, or as soon as the page is uncovered, so entrances never play unseen. */
export function onPageVisible(start: () => void): () => void {
  if (!document.documentElement.dataset.covered) {
    start();
    return () => {};
  }
  window.addEventListener(PAGE_VISIBLE, start, { once: true });
  return () => window.removeEventListener(PAGE_VISIBLE, start);
}

/**
 * Plays a paused timeline with a capped frame delta. Lenis needs lagSmoothing off, so a busy
 * route mount or hydration would otherwise skip the timeline ahead.
 */
export function playSteady(tl: gsap.core.Timeline, canStep: () => boolean = () => true): () => void {
  const step = (_time: number, delta: number) => {
    if (!canStep()) return;
    tl.time(tl.time() + (Math.min(delta, 50) / 1000) * tl.timeScale());
    if (tl.progress() === 1) gsap.ticker.remove(step);
  };
  gsap.ticker.add(step);
  return () => gsap.ticker.remove(step);
}

export { gsap, ScrollTrigger, SplitText };
