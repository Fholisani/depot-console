import { describe, expect, it } from 'vitest';
import type { FilePlace } from '../api/models';
import { dayOf, deviceText, mainPlace, noonOf, placesInherited, placesText, takenText } from './facts';

const place = (name: string, kind: FilePlace['kind']): FilePlace => ({ name, kind, source: 'gps', confidence: 0.9, approx: false });

describe('facts helpers', () => {
  it('says where the date came from', () => {
    expect(takenText({ takenAt: '2025-07-05T11:55:19Z', takenSource: 'file', takenApprox: false }))
      .toBe('Taken 5 Jul 2025 at 13:55, from the file');
    expect(takenText({ takenAt: '2024-11-03T10:00:00Z', takenSource: 'filename', takenApprox: true }))
      .toBe('Received about 3 Nov 2024, from the file name');
    expect(takenText({ takenAt: '2026-11-28T10:25:21Z', takenSource: 'upload', takenApprox: true }))
      .toBe('Uploaded 28 Nov 2026: the file has no date');
    expect(takenText({ takenAt: '2022-02-14T08:30:00Z', takenSource: 'manual', takenApprox: false }))
      .toBe('Taken 14 Feb 2022, set by you');
    expect(takenText({ takenAt: '2026-11-22T05:09:24Z', takenSource: 'ride', takenApprox: false }))
      .toBe('Filmed 22 Nov 2026 at 07:09, from the ride it was filmed on');
    expect(takenText({ takenAt: null, takenSource: null, takenApprox: false })).toBeNull();
  });

  it('lists places and picks the most specific one', () => {
    const places = [place('Montecasino', 'venue'), place('Fourways', 'suburb'), place('Gauteng', 'province')];
    expect(placesText(places)).toBe('Montecasino, Fourways, Gauteng');
    expect(mainPlace(places)?.name).toBe('Montecasino');
    expect(mainPlace([place('Gauteng', 'province')])?.name).toBe('Gauteng');
    expect(mainPlace([])).toBeNull();
    expect(mainPlace(undefined)).toBeNull();
    expect(placesText(undefined)).toBe('');
  });

  it('knows when the places were taken from photos around the same time', () => {
    const inherited = { ...place('Gauteng', 'province'), source: 'inherited' as const, approx: true };
    expect(placesInherited([inherited, { ...inherited, name: 'South Africa', kind: 'country' }])).toBe(true);
    expect(placesInherited([place('Montecasino', 'venue')])).toBe(false);
    expect(placesInherited([])).toBe(false);
    expect(placesInherited(undefined)).toBe(false);
  });

  it('names the device without repeating the make', () => {
    expect(deviceText({ deviceMake: 'Apple', deviceModel: 'iPhone 15 Plus' })).toBe('Apple iPhone 15 Plus');
    expect(deviceText({ deviceMake: 'Canon', deviceModel: 'Canon EOS R8' })).toBe('Canon EOS R8');
    expect(deviceText({ deviceMake: 'samsung', deviceModel: null })).toBe('samsung');
    expect(deviceText({ deviceMake: null, deviceModel: null })).toBeNull();
  });

  it('turns a day into noon South African time and back', () => {
    expect(noonOf('2022-02-14')).toBe('2022-02-14T12:00:00+02:00');
    expect(dayOf('2022-02-14T10:00:00Z')).toBe('2022-02-14');
    expect(dayOf('2022-02-14T23:30:00Z')).toBe('2022-02-15');
  });
});
