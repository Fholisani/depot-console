/** Formatting and drawing helpers for rides (media-search spec, Requirement 4.4). Pure, so they are tested. */

/** 96169 m -> "96.2 km"; under 1 km in metres. */
export function km(m: number | null | undefined): string {
  if (m == null) {
    return '–';
  }
  return m < 1000 ? `${Math.round(m)} m` : `${(m / 1000).toFixed(1)} km`;
}

/** m/s -> "26.6 km/h". */
export function kmh(ms: number | null | undefined): string {
  return ms == null ? '–' : `${(ms * 3.6).toFixed(1)} km/h`;
}

/** 13859 s -> "3:50:59"; under an hour "12:05". */
export function duration(s: number | null | undefined): string {
  if (s == null) {
    return '–';
  }
  const t = Math.round(s);
  const h = Math.floor(t / 3600);
  const m = Math.floor((t % 3600) / 60);
  const sec = t % 60;
  const mm = String(m).padStart(h > 0 ? 2 : 1, '0');
  const ss = String(sec).padStart(2, '0');
  return h > 0 ? `${h}:${mm}:${ss}` : `${mm}:${ss}`;
}

/**
 * An SVG polyline for a series of numbers (nulls are skipped), scaled into a width x height box with the
 * smallest value at the bottom. Empty when there are fewer than two values.
 */
export function chartPath(values: readonly (number | null)[], width: number, height: number): string {
  const pts: [number, number][] = [];
  values.forEach((v, i) => {
    if (v != null && Number.isFinite(v)) {
      pts.push([i, v]);
    }
  });
  if (pts.length < 2) {
    return '';
  }
  const ys = pts.map((p) => p[1]);
  const lo = Math.min(...ys);
  const hi = Math.max(...ys);
  const span = hi - lo || 1;
  const last = Math.max(1, values.length - 1);
  return pts
    .map(([i, v]) => `${((i / last) * width).toFixed(1)},${(height - ((v - lo) / span) * height).toFixed(1)}`)
    .join(' ');
}

/** The smallest and largest of the values that are present, or null. */
export function range(values: readonly (number | null)[]): [number, number] | null {
  const ys = values.filter((v): v is number => v != null && Number.isFinite(v));
  return ys.length === 0 ? null : [Math.min(...ys), Math.max(...ys)];
}

/**
 * The route as an SVG polyline in a width x height box, north up, with the same scale on both axes (a
 * degree of longitude is shorter than one of latitude away from the equator).
 */
export function routePath(route: readonly number[][], width: number, height: number): string {
  if (route.length < 2) {
    return '';
  }
  const lats = route.map((p) => p[0]);
  const lons = route.map((p) => p[1]);
  const midLat = (Math.min(...lats) + Math.max(...lats)) / 2;
  const k = Math.cos((midLat * Math.PI) / 180);
  const xs = lons.map((l) => l * k);
  const minX = Math.min(...xs);
  const maxX = Math.max(...xs);
  const minY = Math.min(...lats);
  const maxY = Math.max(...lats);
  const scale = Math.min(width / (maxX - minX || 1e-9), height / (maxY - minY || 1e-9));
  const offX = (width - (maxX - minX) * scale) / 2;
  const offY = (height - (maxY - minY) * scale) / 2;
  return route
    .map((p, i) => `${(offX + (xs[i] - minX) * scale).toFixed(1)},${(offY + (maxY - p[0]) * scale).toFixed(1)}`)
    .join(' ');
}
