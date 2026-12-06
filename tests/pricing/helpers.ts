import { winter202627 } from '../../app/pricing/seasons/winter-2026-27.ts';

import type {
  Activity,
  AgeBand,
  Card,
  Party,
  Person,
  Trip,
} from '../../app/pricing/types.ts';

export const season = winter202627;

let next = 0;

export function person(
  age: AgeBand,
  activities: Activity[],
  card: Card = 'none',
): Person {
  return { id: `t${++next}`, name: '', age, activities, card };
}

export function trip(change: Partial<Trip> = {}): Trip {
  return {
    days: 3,
    highSeason: false,
    saturday: false,
    residents: false,
    advanceSale: true,
    ...change,
  };
}

export function party(people: Person[], change: Partial<Trip> = {}): Party {
  return { trip: trip(change), people };
}
