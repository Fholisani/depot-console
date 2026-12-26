import { describe, expect, it } from 'vitest';
import { birthText, chipText, examples, momentText } from './people';

describe('people helpers', () => {
  it('writes the birth date as precisely as it is known', () => {
    expect(birthText({ birthDate: '2022-02-14', birthPrecision: 'day' })).toBe('Born 14 Feb 2022');
    expect(birthText({ birthDate: '2022-02-01', birthPrecision: 'month' })).toBe('Born Feb 2022');
    expect(birthText({ birthDate: null, birthPrecision: 'day' })).toBe('No birth date');
  });

  it('suggests searches with the owner’s own people', () => {
    expect(examples([])).toEqual(['when Vhuhulu was a little baby', 'Vhuhulu in Montecasino']);
    expect(examples([{ name: 'Thendo', birthDate: null }, { name: 'Vhuhulu', birthDate: '2022-02-14' }])[0])
      .toBe('when Vhuhulu was a little baby');
    expect(examples([{ name: 'Thendo', birthDate: null }])[0]).toBe('Thendo in Joburg');
  });

  it('labels each kind of understood filter', () => {
    expect(chipText({ type: 'person', label: 'Vhuhulu', value: 'x' })).toBe('👤 Vhuhulu');
    expect(chipText({ type: 'age', label: 'little baby (Feb 2022 to Feb 2023)', value: 'x' })).toBe('🍼 little baby (Feb 2022 to Feb 2023)');
    expect(chipText({ type: 'speed', label: 'very fast (over 58 km/h, your top 5 %)', value: 'very_fast' }))
      .toBe('🚴 very fast (over 58 km/h, your top 5 %)');
    expect(chipText({ type: 'place', label: 'Montecasino', value: 'Montecasino' })).toBe('📍 Montecasino');
    expect(chipText({ type: 'date', label: '2024', value: '2024' })).toBe('📅 2024');
    expect(chipText({ type: 'type', label: 'Videos', value: 'video' })).toBe('Videos');
  });
  it('writes the moments of a speed search hit', () => {
    expect(momentText([{ tMs: 8000, reason: '63 km/h' }, { tMs: 70500, reason: '58 km/h' }])).toBe('0:08 · 63 km/h, 1:10 · 58 km/h');
    expect(momentText([])).toBeNull();
    expect(momentText(undefined)).toBeNull();
  });
});
