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
/** South African time has no daylight saving: always UTC+2. */
const SAST_MS = 2 * 3600 * 1000;
/** "07:09:25" (South African time) of an instant. */
export function localTime(iso: string): string {
  return new Date(Date.parse(iso) + SAST_MS).toISOString().slice(11, 19);
}
/**
 * The instant of a time of day ("07:09:25" or "07:09", South African time) on the day a ride started; a
 * time before the ride's start by more than an hour is taken as the next day (a ride past midnight).
 * Null when the time is not one.
 */
export function startOnRideAt(rideStartedAt: string, time: string): string | null {
  const m = /^(\d{1,2}):(\d{2})(?::(\d{2}))?$/.exec(time.trim());
  if (!m || +m[1] > 23 || +m[2] > 59 || +(m[3] ?? 0) > 59) {
    return null;
  }
  const start = Date.parse(rideStartedAt);
  const day = new Date(start + SAST_MS).toISOString().slice(0, 10);
  let t = Date.parse(`${day}T${m[1].padStart(2, '0')}:${m[2]}:${m[3] ?? '00'}Z`) - SAST_MS;
  if (t < start - 3600 * 1000) {
    t += 24 * 3600 * 1000;
  }
  return new Date(t).toISOString().replace('.000Z', 'Z');
}
/** An instant moved by whole seconds. */
export function shifted(iso: string, seconds: number): string {
  return new Date(Date.parse(iso) + seconds * 1000).toISOString().replace('.000Z', 'Z');
}
