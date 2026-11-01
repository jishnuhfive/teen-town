// src/components/AboutYou.tsx
// "About you": age and grade. Both optional, saved only on this device. Setting an age earns a stamp.
import { useId } from "react";
import { me, AGES, ageLabel, type Me } from "../lib/me";
import { earn } from "../lib/stamps";
import css from "./AboutYou.module.css";

export function AboutYou({ compact }: { compact?: boolean }) {
  const { age, grade } = me.use();
  const id = useId();
  return (
    <fieldset className={css.root} data-compact={compact || undefined}>
      <legend className={css.legend}>About you</legend>
      <label className={css.field} htmlFor={`${id}-age`}>
        <span>Age</span>
        <select
          id={`${id}-age`}
          value={age ?? ""}
          onChange={(e) => {
            const v = e.target.value ? Number(e.target.value) : null;
            me.set({ age: v });
            if (v !== null) earn("set-age");
          }}
        >
          <option value="">Not set</option>
          {AGES.map((a) => <option key={a} value={a}>{ageLabel(a)}</option>)}
        </select>
      </label>
      <label className={css.field} htmlFor={`${id}-grade`}>
        <span>Grade</span>
        <select id={`${id}-grade`} value={grade ?? ""} onChange={(e) => me.set({ grade: (e.target.value ? Number(e.target.value) : null) as Me["grade"] })}>
          <option value="">Not set</option>
          {[9, 10, 11, 12].map((g) => <option key={g} value={g}>{g}</option>)}
        </select>
      </label>
      {!compact && <p className="small muted">Saved only on this device. We use it to show what you're old enough for.</p>}
    </fieldset>
  );
}
