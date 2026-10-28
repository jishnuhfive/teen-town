// src/lib/nav.ts
// Navigation with a gentle cross-fade (the View Transitions API) when the browser has it and motion is allowed.
import { useCallback } from "react";
import { flushSync } from "react-dom";
import { useNavigate } from "react-router-dom";
import { isReduced } from "./motion";

export function useGo() {
  const navigate = useNavigate();
  return useCallback(
    (to: string) => {
      const doc = document as Document & { startViewTransition?: (cb: () => void) => unknown };
      if (doc.startViewTransition && !isReduced()) doc.startViewTransition(() => flushSync(() => navigate(to)));
      else navigate(to);
    },
    [navigate],
  );
}
