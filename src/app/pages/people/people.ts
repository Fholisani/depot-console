import type { Person, SearchFilter } from '../../core/api/models';

/** "Born 14 Feb 2022", "Born Feb 2022" (month only) or "No birth date". */
export function birthText(p: Pick<Person, 'birthDate' | 'birthPrecision'>): string {
  if (!p.birthDate) {
    return 'No birth date';
  }
  const [y, m, d] = p.birthDate.split('-').map(Number);
  const month = new Date(Date.UTC(y, m - 1, 1)).toLocaleDateString('en-GB', { month: 'short', timeZone: 'UTC' });
  return p.birthPrecision === 'month' ? `Born ${month} ${y}` : `Born ${d} ${month} ${y}`;
}

/** Example searches for the owner's people; generic ones when there are none yet. */
export function examples(people: readonly Pick<Person, 'name' | 'birthDate'>[]): string[] {
  const named = people.find((p) => p.birthDate) ?? people[0];
  if (!named) {
    return ['when Vhuhulu was a little baby', 'Vhuhulu in Montecasino'];
  }
  return named.birthDate
    ? [`when ${named.name} was a little baby`, `${named.name} in Joburg`]
    : [`${named.name} in Joburg`, `${named.name} in 2024`];
}

/** The chip text of a filter a search was understood as. */
export function chipText(f: SearchFilter): string {
  switch (f.type) {
    case 'person':
      return `👤 ${f.label}`;
    case 'age':
      return `🍼 ${f.label}`;
    case 'place':
      return `📍 ${f.label}`;
    case 'date':
      return `📅 ${f.label}`;
    case 'type':
      return f.label;
    default:
      return f.label;
  }
}
