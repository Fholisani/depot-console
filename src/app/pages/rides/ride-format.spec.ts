import { describe, expect, it } from 'vitest';
import { chartPath, duration, km, kmh, range, routePath } from './ride-format';

describe('ride formatting', () => {
  it('writes distances, speeds and durations', () => {
    expect(km(96169.23)).toBe('96.2 km');
    expect(km(456)).toBe('456 m');
    expect(km(null)).toBe('–');
    expect(kmh(7.402)).toBe('26.6 km/h');
    expect(kmh(20.012)).toBe('72.0 km/h');
    expect(duration(13859)).toBe('3:50:59');
    expect(duration(725)).toBe('12:05');
    expect(duration(undefined)).toBe('–');
  });

  it('draws a chart with the smallest value at the bottom and skips missing values', () => {
    expect(chartPath([0, 10], 100, 50)).toBe('0.0,50.0 100.0,0.0');
    expect(chartPath([5, null, 5], 100, 50)).toBe('0.0,50.0 100.0,50.0');
    expect(chartPath([3], 100, 50)).toBe('');
    expect(range([null, 4, 9, 2])).toEqual([2, 9]);
    expect(range([null])).toBeNull();
  });

  it('draws the route north up with equal scales', () => {
    // A square of 0.01 degrees at the equator stays a square.
    const square = routePath([[0, 0], [0.01, 0], [0.01, 0.01], [0, 0.01]], 100, 100);
    expect(square.split(' ')).toEqual(['0.0,100.0', '0.0,0.0', '100.0,0.0', '100.0,100.0']);
    expect(routePath([[1, 1]], 100, 100)).toBe('');
  });
});
