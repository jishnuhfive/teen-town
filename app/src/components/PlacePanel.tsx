// src/components/PlacePanel.tsx
// The info panel for one place: a card on the right on wide screens, a bottom sheet on phones.
// It slides in (fades with reduced motion), closes with the button or Esc, and never traps focus.
import { useEffect, useLayoutEffect, useRef } from "react";
import gsap from "gsap";
import { isLandmark, type BuildingId } from "../lib/types";
import { LANDMARK_BLURB, PLACES } from "../data/places";
import { byPlace, placeNext, placeState, STATUS_TEXT } from "../lib/places";
import { isReduced } from "../lib/motion";
import { ResourceCard } from "./ResourceCard";
import { IconClose, IconFlag } from "./Icons";
import css from "./PlacePanel.module.css";

const IN_MS = 0.38;
const OUT_MS = 0.22;
const EASE_POP = "back.out(1.6)"; // matches --ease-pop
const isPhone = () => window.matchMedia("(max-width: 899px)").matches;

type Props = { id: BuildingId; at: Date; onClose: () => void };

export function PlacePanel({ id, at, onClose }: Props) {
  const root = useRef<HTMLElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const closing = useRef(false);
  const state = placeState(id, at);
  const next = placeNext(id, at);
  // Give and work records first; school and meal-help records (such as "Need food?") come after them.
  const resources = [...byPlace(id)].sort((a, b) => Number(a.track.includes("school")) - Number(b.track.includes("school")));
  const landmark = isLandmark(id);
  const unconfirmed = resources.some((r) => !r.source.verified);

  useLayoutEffect(() => {
    const el = root.current!;
    const ctx = gsap.context(() => {
      if (isReduced()) gsap.fromTo(el, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.2 });
      else gsap.fromTo(el, { autoAlpha: 0, x: isPhone() ? 0 : 24, y: isPhone() ? 40 : 0 }, { autoAlpha: 1, x: 0, y: 0, duration: IN_MS, ease: EASE_POP });
    });
    el.scrollTop = 0;
    heading.current?.focus({ preventScroll: true });
    return () => ctx.revert();
  }, [id]);

  const close = () => {
    if (closing.current) return;
    closing.current = true;
    const el = root.current;
    if (!el || isReduced()) { onClose(); return; }
    gsap.to(el, { autoAlpha: 0, x: isPhone() ? 0 : 24, y: isPhone() ? 40 : 0, duration: OUT_MS, ease: "power2.out", onComplete: onClose });
  };
  const closeRef = useRef(close);
  useEffect(() => { closeRef.current = close; });

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape" && !e.defaultPrevented) closeRef.current(); };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);

  return (
    <aside ref={root} className={css.panel} aria-labelledby="place-title" data-panel>
      <div className={css.handle} aria-hidden="true" />
      <div className={css.top}>
        <h2 id="place-title" ref={heading} tabIndex={-1} className={css.title}>{PLACES[id].name}</h2>
        <button type="button" className="icon-btn" onClick={close} aria-label={`Close ${PLACES[id].name}`}>
          <IconClose />
        </button>
      </div>
      {landmark ? (
        <p className={css.status}><span className="badge badge--sun"><IconFlag /> Landmark</span></p>
      ) : (
        <>
          <p className={css.status}>
            <span className={`badge badge--${state}`}>{state === "unknown" ? "Unverified" : STATUS_TEXT[state]}</span>
            {next && <span className="small">{next === "Closed for the season" ? "Closed for the season. Returns in spring; dates not posted yet." : next}</span>}
          </p>
          {unconfirmed && <p className="small muted">Not confirmed by our team yet. Call ahead before you go.</p>}
        </>
      )}
      <p className={css.blurb}>{PLACES[id].blurb}</p>
      {landmark && <p className="small muted">{LANDMARK_BLURB}</p>}
      <div className={css.list}>
        {resources.map((r) => <ResourceCard key={r.id} r={r} at={at} headingLevel={3} />)}
      </div>
    </aside>
  );
}
