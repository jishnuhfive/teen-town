// src/components/Filters.tsx
// The filter chips: toggle buttons (aria-pressed), a live count and a Clear button. Used by the Town and Help pages.
import type { ReactNode } from "react";
import { AVAILABLE_FILTERS, type FilterId } from "../lib/places";
import { IconCheck } from "./Icons";
import css from "./Filters.module.css";

type Props = {
  active: ReadonlySet<FilterId>;
  onChange: (next: Set<FilterId>) => void;
  count: string; // e.g. "4 of 7 places match"
  label?: string;
  floating?: boolean; // on the 3D town: a translucent pill row
  extra?: ReactNode; // e.g. the "About you" age control
};

export function Filters({ active, onChange, count, label = "Filter places", floating, extra }: Props) {
  const toggle = (id: FilterId) => {
    const next = new Set(active);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    onChange(next);
  };
  return (
    <div className={css.root} data-floating={floating || undefined} role="group" aria-label={label}>
      <ul className={css.chips} role="list">
        {AVAILABLE_FILTERS.map((f) => (
          <li key={f.id}>
            <button type="button" className={css.chip} aria-pressed={active.has(f.id)} onClick={() => toggle(f.id)}>
              <span className={css.fill} aria-hidden="true" />
              <span className={css.tick} aria-hidden="true"><IconCheck /></span>
              <span className={css.text}>{f.label}</span>
            </button>
          </li>
        ))}
      </ul>
      <p className={css.count} aria-live="polite">{count}</p>
      {extra && <div className={css.extra}>{extra}</div>}
      {active.size > 0 && (
        <button type="button" className={css.clear} onClick={() => onChange(new Set())}>
          Clear
        </button>
      )}
    </div>
  );
}
