// src/components/Split.tsx
import { Fragment } from "react";

// Splits a line into one span per character so GSAP can blur them in letter by letter. Spaces stay real spaces.
// The visible characters are aria-hidden: put the full text in aria-label on the parent heading.
export function Split({ text }: { text: string }) {
  return (
    <>
      {Array.from(text).map((ch, i) =>
        ch === " " ? (
          <Fragment key={i}> </Fragment>
        ) : (
          <span key={i} data-piece aria-hidden="true" style={{ display: "inline-block" }}>
            {ch}
          </span>
        ),
      )}
    </>
  );
}
