// src/components/Stamp.tsx
// A passport stamp badge, and the "slam": the badge drops in, a ring pulses out at touchdown, a little shake.
import { useLayoutEffect, useRef } from "react";
import gsap from "gsap";
import { StampGlyph } from "./Icons";
import type { StampDef } from "../lib/stamps";
import { isReduced } from "../lib/motion";
import css from "./Stamp.module.css";

const SLAM_IN = 0.35;
const RING = 0.6;
const SHAKE = 0.1;

function slam(badge: HTMLElement, ring: HTMLElement | null) {
  if (isReduced()) {
    gsap.fromTo(badge, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.3 });
    return;
  }
  const tl = gsap.timeline();
  tl.fromTo(badge, { scale: 2.4, rotation: -18, autoAlpha: 0 }, { scale: 1, rotation: -6, autoAlpha: 1, duration: SLAM_IN, ease: "back.out(2.2)" });
  if (ring) tl.fromTo(ring, { scale: 0.6, autoAlpha: 0.6 }, { scale: 1.8, autoAlpha: 0, duration: RING, ease: "power2.out" }, SLAM_IN - 0.05);
  tl.to(badge, { x: 2, duration: SHAKE / 4, yoyo: true, repeat: 3, ease: "none" }, SLAM_IN - 0.05).set(badge, { x: 0 });
  return tl;
}

type Props = { def: StampDef; earned: boolean; date?: string | null; animate?: boolean; size?: "lg" | "sm" };

export function Stamp({ def, earned, date, animate, size = "lg" }: Props) {
  const badge = useRef<HTMLDivElement>(null);
  const ring = useRef<HTMLSpanElement>(null);
  useLayoutEffect(() => {
    if (!animate || !badge.current) return;
    const ctx = gsap.context(() => { slam(badge.current!, ring.current); });
    return () => ctx.revert();
  }, [animate]);
  return (
    <div className={css.wrap} data-size={size}>
      <div className={css.badgeWrap}>
        <span ref={ring} className={css.ring} aria-hidden="true" />
        <div ref={badge} className={css.badge} data-earned={earned} style={earned ? { background: def.fill } : undefined}>
          <StampGlyph glyph={def.glyph} />
        </div>
      </div>
      {size === "lg" && (
        <div className={css.text}>
          <strong>{def.name}</strong>
          {earned ? (
            <span className="small muted">{date ? `Earned ${date}` : "Earned"}</span>
          ) : (
            <span className="small muted"><span className="visually-hidden">Not earned yet. How to earn it: </span>{def.how}</span>
          )}
        </div>
      )}
    </div>
  );
}
