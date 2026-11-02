// src/components/Town2D.tsx
// The flat town: one big card per place, with the same status, filters and time travel as the 3D town.
// The seven services come first, then the five landmarks "Around Alpharetta".
// A first-class mode (lighter, calmer, and the one that works everywhere), not an apology.
import { PLACES } from "../data/places";
import { LANDMARK_IDS, RESOURCE_IDS, type BuildingId, type OpenState } from "../lib/types";
import { placeNext, STATUS_TEXT } from "../lib/places";
import { BuildingGlyph, IconFlag } from "./Icons";
import css from "./Town2D.module.css";

type Props = {
  states: Record<BuildingId, OpenState>;
  at: Date;
  match: ReadonlySet<BuildingId> | null;
  selected: BuildingId | null;
  onOpen: (id: BuildingId) => void;
};

export function Town2D({ states, at, match, selected, onOpen }: Props) {
  const card = (id: BuildingId, landmark: boolean) => {
    const dim = !landmark && match && !match.has(id);
    const next = landmark ? null : placeNext(id, at);
    const H = landmark ? "h3" : "h2";
    return (
      <li key={id} className={css.card} data-dim={dim || undefined} data-selected={selected === id || undefined}>
        <div className={css.art}><BuildingGlyph id={id} size={88} /></div>
        <div className={css.body}>
          <H className={css.name}>{PLACES[id].name}</H>
          <p className={css.status}>
            {landmark ? (
              <span className="badge badge--sun"><IconFlag /> Landmark</span>
            ) : (
              states[id] !== "unknown" && <span className={`badge badge--${states[id]}`}>{STATUS_TEXT[states[id]]}</span>
            )}
            {next && <span className="small">{next}</span>}
            {dim && <span className="small muted">Doesn't match your filters</span>}
          </p>
          <p className={css.blurb}>{PLACES[id].blurb}</p>
          <button type="button" className="btn btn--small" onClick={() => onOpen(id)} aria-label={`Visit ${PLACES[id].name}`}>
            Visit
          </button>
        </div>
      </li>
    );
  };
  return (
    <>
      <ul className={css.grid} role="list" aria-label="Places to eat and get help">
        {RESOURCE_IDS.map((id) => card(id, false))}
      </ul>
      <h2 className={css.groupTitle} id="around-alpharetta">Around Alpharetta</h2>
      <p className="muted">Landmarks everyone in Alpharetta knows. They are not services, so they have no hours here.</p>
      <ul className={css.grid} role="list" aria-labelledby="around-alpharetta">
        {LANDMARK_IDS.map((id) => card(id, true))}
      </ul>
    </>
  );
}
