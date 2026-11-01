// src/components/MapPreview.tsx
// A Google Maps preview that costs nothing until it is asked for. It starts as a plain card (name, address, buttons);
// "Show map" loads the Maps Embed API iframe only when there is a key and a network. If the map can't load within
// 6 seconds, or there is no key or no network, the card stays and explains. The two buttons always work.
import { useEffect, useRef, useState } from "react";
import { mapsDirectionsUrl, mapsEmbedUrl, mapsOpenUrl, mapQuery, type PlaceForMap } from "../lib/mapsUrl";
import { earn } from "../lib/stamps";
import { IconMap } from "./Icons";
import css from "./MapPreview.module.css";

const LOAD_TIMEOUT_MS = 6000;
const KEY = (import.meta.env.VITE_GOOGLE_MAPS_KEY as string | undefined) ?? "";

type State = "idle" | "loading" | "loaded" | "failed";

export function MapPreview({ place, phone }: { place: PlaceForMap; phone?: string | null }) {
  const [state, setState] = useState<State>("idle");
  const timer = useRef(0);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  const show = () => {
    earn("open-map");
    if (!KEY || !navigator.onLine) { setState("failed"); return; }
    setState("loading");
    timer.current = window.setTimeout(() => setState((s) => (s === "loading" ? "failed" : s)), LOAD_TIMEOUT_MS);
  };
  const where = mapQuery(place);

  return (
    <div className={css.root}>
      {state === "loading" || state === "loaded" ? (
        <iframe
          className={css.frame}
          title={`Map of ${place.name}`}
          src={mapsEmbedUrl(KEY, place)}
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
          allowFullScreen
          width="100%"
          height="220"
          onLoad={() => { window.clearTimeout(timer.current); setState("loaded"); }}
        />
      ) : (
        <div className={css.card}>
          <IconMap className={css.pin} aria-hidden="true" />
          <div>
            <p className={css.name}>{place.name}</p>
            <p className={css.addr}>{where}</p>
            {phone && <p className="small">Phone: {phone}</p>}
          </div>
          {state === "idle" && (
            <button type="button" className="btn btn--ghost btn--small" onClick={show}>Show map</button>
          )}
        </div>
      )}
      {state === "loading" && <p className="small muted" role="status">Loading the map…</p>}
      {state === "failed" && (
        <p className="small" role="status">
          {KEY ? "Map couldn't load. Open it in Google Maps instead." : "The map preview isn't set up on this copy of Teen Town."} You're offline? The address and phone number above still work.
        </p>
      )}
      <div className={css.buttons}>
        <a className="btn btn--ghost btn--small" href={mapsOpenUrl(place)} target="_blank" rel="noopener" onClick={() => earn("open-map")}>Open in Google Maps</a>
        <a className="btn btn--ghost btn--small" href={mapsDirectionsUrl(place)} target="_blank" rel="noopener" onClick={() => earn("open-map")}>Directions</a>
      </div>
      <p className={`small muted ${css.url}`}>{mapsOpenUrl(place)}</p>
      <p className="small muted">Showing the map loads it from Google. Teen Town does not send anything else.</p>
    </div>
  );
}
