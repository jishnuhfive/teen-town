// src/lib/reveal.ts
// The two page reveals: "chars" (letters blur in one by one) for titles, "rise" for cards and blocks.
import { useLayoutEffect, type RefObject } from "react";
import gsap from "gsap";
import { isReduced } from "./motion";

const CHARS = { duration: 0.5, stagger: 0.04, blur: 18, y: 14 };
const RISE = { duration: 0.5, stagger: 0.06, blur: 8, y: 14 };

export function chars(targets: gsap.TweenTarget, delay = 0) {
  if (isReduced()) return gsap.fromTo(targets, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.3, delay });
  return gsap.fromTo(
    targets,
    { autoAlpha: 0, filter: `blur(${CHARS.blur}px)`, y: CHARS.y },
    { autoAlpha: 1, filter: "blur(0px)", y: 0, duration: CHARS.duration, ease: "power2.out", stagger: CHARS.stagger, delay, clearProps: "filter" },
  );
}

export function rise(targets: gsap.TweenTarget, delay = 0, stagger = RISE.stagger) {
  if (isReduced()) return gsap.fromTo(targets, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.3, delay });
  return gsap.fromTo(
    targets,
    { autoAlpha: 0, y: RISE.y, filter: `blur(${RISE.blur}px)` },
    { autoAlpha: 1, y: 0, filter: "blur(0px)", duration: RISE.duration, ease: "power2.out", stagger, delay, clearProps: "filter" },
  );
}

// Reveal a page: its title letters, then its [data-rise] blocks. Re-runs when `key` changes.
export function usePageReveal(root: RefObject<HTMLElement | null>, key: unknown = 0) {
  useLayoutEffect(() => {
    const el = root.current;
    if (!el) return;
    const ctx = gsap.context(() => {
      const pieces = el.querySelectorAll("h1 [data-piece]");
      if (pieces.length) chars(pieces);
      const blocks = el.querySelectorAll("[data-rise]");
      if (blocks.length) rise(blocks, 0.15);
    }, el);
    return () => ctx.revert();
  }, [root, key]);
}
