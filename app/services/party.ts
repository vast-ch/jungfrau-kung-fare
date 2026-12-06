import Service from '@ember/service';

import type Owner from '@ember/owner';
import { tracked } from '@glimmer/tracking';

import { compute } from '../pricing/engine.ts';
import { decodeParty, encodeParty } from '../pricing/share.ts';
import { winter202627 } from '../pricing/seasons/winter-2026-27.ts';

import type {
  Activity,
  AgeBand,
  Card,
  Party,
  Person,
  Result,
  Season,
  Trip,
} from '../pricing/types.ts';

/** Ready-made parties, one click each. */
export const PRESETS: Record<
  string,
  { age: AgeBand; activities: Activity[] }[]
> = {
  solo: [{ age: 'adult', activities: ['ski'] }],
  couple: [
    { age: 'adult', activities: ['ski'] },
    { age: 'adult', activities: ['hike', 'joch'] },
  ],
  family: [
    { age: 'adult', activities: ['ski'] },
    { age: 'adult', activities: ['sledge'] },
    { age: 'child', activities: ['ski'] },
    { age: 'child', activities: ['sledge'] },
  ],
};

const today = () => new Date().toISOString().slice(0, 10);

/**
 * Who is coming, what they want and for how long: the form's state, and the
 * price of it. Every change goes to the URL (replaceState), so a reload or a
 * shared link shows the same party.
 */
export default class PartyService extends Service {
  season: Season = winter202627;

  @tracked people: Person[] = [];
  @tracked trip: Trip = this.defaultTrip();

  #next = 1;

  constructor(owner: Owner) {
    super(owner);
    this.load();
  }

  get party(): Party {
    return { trip: this.trip, people: this.people };
  }

  /** The price of it all: recomputed when anything above changes. */
  get result(): Result {
    return compute(this.party, this.season);
  }

  defaultTrip(): Trip {
    return {
      days: 3,
      highSeason: false,
      saturday: false,
      residents: false,
      advanceSale: today() <= this.season.advanceSaleUntil,
    };
  }

  // --- people

  add = (age: AgeBand, activities?: Activity[]) => {
    const last = this.people.at(-1);

    this.people = [
      ...this.people,
      {
        id: `p${this.#next++}`,
        name: '',
        age,
        // The same plans as the one before: a family mostly does things
        // together, and it's one click less
        activities: activities ?? (last ? [...last.activities] : ['ski']),
        card: last?.card ?? 'none',
      },
    ];
    this.syncUrl();
  };

  remove = (id: string) => {
    this.people = this.people.filter((p) => p.id !== id);
    this.syncUrl();
  };

  update = (id: string, change: Partial<Person>) => {
    this.people = this.people.map((p) =>
      p.id === id ? { ...p, ...change } : p,
    );
    this.syncUrl();
  };

  toggleActivity = (id: string, activity: Activity) => {
    const person = this.people.find((p) => p.id === id);

    if (!person) return;

    const activities = person.activities.includes(activity)
      ? person.activities.filter((a) => a !== activity)
      : [...person.activities, activity];

    this.update(id, { activities });
  };

  setCard = (id: string, card: Card) => {
    this.update(id, { card });
  };

  /** The same card for everyone: one click for a family of GA holders. */
  setCardForAll = (card: Card) => {
    this.people = this.people.map((p) => ({ ...p, card }));
    this.syncUrl();
  };

  preset = (name: keyof typeof PRESETS) => {
    this.people = [];
    for (const { age, activities } of PRESETS[name] ?? []) {
      this.add(age, [...activities]);
    }
  };

  reset = () => {
    this.people = [];
    this.trip = this.defaultTrip();
    this.#next = 1;
    this.add('adult', ['ski']);
  };

  /** Its name, or "Kid 2": numbered within its age, in the given words. */
  labelOf(person: Person, word: (age: AgeBand, n: number) => string) {
    if (person.name) return person.name;

    const same = this.people.filter((p) => p.age === person.age);

    return word(person.age, same.findIndex((p) => p.id === person.id) + 1);
  }

  // --- the trip

  setTrip = (change: Partial<Trip>) => {
    this.trip = { ...this.trip, ...change };
    this.syncUrl();
  };

  // --- the URL

  load() {
    if (typeof window === 'undefined') return;

    const party = decodeParty(
      new URLSearchParams(window.location.search),
      this.defaultTrip(),
    );

    if (party) {
      this.people = party.people;
      this.trip = party.trip;
      this.#next = party.people.length + 1;
    } else {
      this.reset();
    }
  }

  get shareUrl() {
    if (typeof window === 'undefined') return '';

    const url = new URL(window.location.href);

    for (const key of ['who', 'trip', 'names']) url.searchParams.delete(key);
    for (const [key, value] of Object.entries(encodeParty(this.party))) {
      url.searchParams.set(key, value);
    }

    return url.toString();
  }

  syncUrl() {
    if (typeof window === 'undefined') return;
    window.history.replaceState(window.history.state, '', this.shareUrl);
  }
}

declare module '@ember/service' {
  interface Registry {
    party: PartyService;
  }
}
