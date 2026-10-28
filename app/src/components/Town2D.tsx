// src/components/Town2D.tsx
// The flat town: seven big cards, one per place, with the same status, filters and time travel as the 3D town.
// A first-class mode (lighter, calmer, and the one that works everywhere), not an apology.
import { PLACES } from "../data/places";
import { BUILDING_IDS, type BuildingId, type OpenState } from "../lib/types";
import { placeNext, STATUS_TEXT } from "../lib/places";
import { BuildingGlyph } from "./Icons";
import css from "./Town2D.module.css";

type Props = {
  states: Record<BuildingId, OpenState>;
  at: Date;
  match: ReadonlySet<BuildingId> | null;
  selected: BuildingId | null;
  onOpen: (id: BuildingId) => void;
};

export function Town2D({ states, at, match, selected, onOpen }: Props) {
  return (
    <ul className={css.grid} role="list" aria-label="Places in Table Town">
      {BUILDING_IDS.map((id) => {
        const dim = match && !match.has(id);
        const next = placeNext(id, at);
        return (
          <li key={id} className={css.card} data-dim={dim || undefined} data-selected={selected === id || undefined}>
            <div className={css.art}><BuildingGlyph id={id} size={88} /></div>
            <div className={css.body}>
              <h2 className={css.name}>{PLACES[id].name}</h2>
              <p className={css.status}>
                <span className={`badge badge--${states[id]}`}>{STATUS_TEXT[states[id]]}</span>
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
      })}
    </ul>
  );
}
