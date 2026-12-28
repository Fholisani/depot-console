import type { FilePlace, MediaFacts } from '../api/models';

/** Where a photo or video's date came from, in words the owner understands (media-search spec, Requirement 1.4). */
export function takenText(f: Pick<MediaFacts, 'takenAt' | 'takenSource' | 'takenApprox'>, locale = 'en-GB'): string | null {
  if (!f.takenAt) {
    return null;
  }
  const when = new Date(f.takenAt);
  const day = when.toLocaleDateString(locale, { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'Africa/Johannesburg' });
  const time = when.toLocaleTimeString(locale, { hour: '2-digit', minute: '2-digit', hour12: false, timeZone: 'Africa/Johannesburg' });
  switch (f.takenSource) {
    case 'file':
      return `Taken ${day} at ${time}, from the file`;
    case 'filename':
      return `Received about ${day}, from the file name`;
    case 'upload':
      return `Uploaded ${day}: the file has no date`;
    case 'manual':
      return `Taken ${day}, set by you`;
    case 'ride':
      return `Filmed ${day} at ${time}, from the ride it was filmed on`;
    default:
      return `Taken ${day}`;
  }
}

/** The places of a file, most specific first, as one line: "Montecasino, Fourways, City of Johannesburg…". */
export function placesText(places: readonly FilePlace[] | undefined): string {
  return (places ?? []).map((p) => p.name).join(', ');
}

/** True when the places were not read from this file's position but taken from photos taken around the same time. */
export function placesInherited(places: readonly FilePlace[] | undefined): boolean {
  return (places ?? []).length > 0 && (places ?? []).every((p) => p.source === 'inherited');
}

/** The specific place (venue or area), when there is one: what to show next to the date. */
export function mainPlace(places: readonly FilePlace[] | undefined): FilePlace | null {
  return (places ?? []).find((p) => p.kind === 'venue' || p.kind === 'area') ?? (places ?? [])[0] ?? null;
}

/** "iPhone 15 Plus" or "samsung SM-G950F"; the make is left out when the model already starts with it. */
export function deviceText(f: Pick<MediaFacts, 'deviceMake' | 'deviceModel'>): string | null {
  const make = f.deviceMake?.trim() ?? '';
  const model = f.deviceModel?.trim() ?? '';
  if (!make && !model) {
    return null;
  }
  return model.toLowerCase().startsWith(make.toLowerCase()) ? model || make : `${make} ${model}`.trim();
}

/** A date input value (2024-03-09) as the moment to send: noon South African time, so the day is that day. */
export function noonOf(day: string): string {
  return `${day}T12:00:00+02:00`;
}

/** The date input value for a moment, in South African time. */
export function dayOf(iso: string): string {
  return new Date(iso).toLocaleDateString('en-CA', { timeZone: 'Africa/Johannesburg' });
}
