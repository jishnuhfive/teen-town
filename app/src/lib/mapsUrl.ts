// src/lib/mapsUrl.ts
// Google Maps links. The embed needs a Maps Embed API key (free, unlimited per Google's docs, read 2026-11-01).
export type PlaceForMap = { name: string; address?: string | null; mapQuery?: string | null };

export function mapQuery(p: PlaceForMap): string {
  if (p.address && p.address.trim()) return p.address.replace(/\s*\(.*?\)\s*/g, " ").replace(/\s+/g, " ").trim();
  if (p.mapQuery && p.mapQuery.trim()) return p.mapQuery.trim();
  return `${p.name}, Alpharetta, GA`;
}
export function mapsEmbedUrl(key: string, p: PlaceForMap): string {
  return `https://www.google.com/maps/embed/v1/place?key=${encodeURIComponent(key)}&q=${encodeURIComponent(mapQuery(p))}&zoom=15`;
}
export function mapsOpenUrl(p: PlaceForMap): string {
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(mapQuery(p))}`;
}
export function mapsDirectionsUrl(p: PlaceForMap): string {
  return `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(mapQuery(p))}`;
}
