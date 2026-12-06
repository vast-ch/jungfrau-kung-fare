import type {
  Activity,
  Confidence,
  DaysProduct,
  Hint,
  LineItem,
  Option,
  Party,
  Person,
  PersonResult,
  Product,
  Result,
  Season,
  SeasonProduct,
  Trip,
} from './types.ts';

// The engine: who wants what -> every way to get it, cheapest first, per
// person and for the whole party. Pure functions; `compute` is the entry.

const RANK: Record<Confidence, number> = {
  confirmed: 0,
  unconfirmed: 1,
  estimate: 2,
};

/** The least sure of the confidences. */
export function worst(...all: Confidence[]): Confidence {
  return all.reduce<Confidence>(
    (a, b) => (RANK[b] > RANK[a] ? b : a),
    'confirmed',
  );
}

interface Needs {
  ski: boolean;
  lifts: boolean;
  joch: boolean;
  alps: boolean;
}

export function needsOf(activities: Activity[]): Needs {
  return {
    ski: activities.includes('ski'),
    lifts: activities.includes('sledge') || activities.includes('hike'),
    joch: activities.includes('joch'),
    alps: activities.includes('alps'),
  };
}

/** The tiers of a days product to offer for a trip: the smallest that fits,
 * and the smallest that unlocks the Top Ticket when the Joch is wanted. */
export function tiersFor(
  product: DaysProduct,
  days: number,
  needs: Needs,
): number[] {
  // The whole season: no day pass for it
  if (days === 0) return [];

  const sizes = Object.keys(product.tiers)
    .map(Number)
    .sort((a, b) => a - b);
  const fit = sizes.find((size) => size >= days);

  if (fit === undefined) return [];

  const result = [fit];
  const joch = product.coverage.joch;

  if (needs.joch && joch.kind === 'topTicket' && fit < joch.fromDays) {
    const unlock = sizes.find((size) => size >= joch.fromDays);

    if (unlock !== undefined) result.push(unlock);
  }

  return result;
}

function hasReduced(product: Product, person: Person) {
  return (
    product.reduced !== undefined &&
    person.card !== 'none' &&
    product.reduced.cards.includes(person.card) &&
    (person.age === 'adult' || person.age === 'youth')
  );
}

/** The pass itself, without the Jungfraujoch: null if not sold to them. */
export function passPrice(
  product: Product,
  person: Person,
  trip: Trip,
  tier?: number,
): LineItem | null {
  const why: string[] = [];
  let price: number | null;

  if (product.kind === 'days') {
    const prices = product.tiers[tier!];

    if (!prices) return null;
    price = prices[person.age];
    if (person.age === 'adult' && trip.highSeason && prices.adultHigh) {
      price = prices.adultHigh;
      why.push('highSeason');
    }
    if (hasReduced(product, person)) {
      const reduced = product.reduced!.tiers[tier!];

      if (reduced !== undefined && price !== null && reduced < price) {
        price = reduced;
        why.push('reduced');
      }
    }
    if (tier! > trip.days) why.push('biggerTier');
  } else {
    const prices: SeasonProduct['regular'] =
      trip.advanceSale && product.advance ? product.advance : product.regular;

    price = prices[person.age];
    if (trip.advanceSale && product.advance) why.push('advanceSale');
    if (hasReduced(product, person) && price !== null) {
      const reduced = product.reduced!.price;

      if (reduced < price) {
        price = reduced;
        why.push('reduced');
      }
    }
  }

  if (price === null) return null;
  if (person.age === 'infant') why.push('infantFree');

  return {
    key: 'pass',
    productId: product.id,
    days: tier,
    price,
    confidence: product.confidence,
    why,
  };
}

function jochTicket(person: Person, season: Season): LineItem {
  return {
    key: 'jochTicket',
    price: season.jochTicket.prices[person.age] ?? 0,
    confidence: season.jochTicket.confidence,
    why: person.age === 'infant' ? ['infantFree'] : [],
  };
}

/** How this person gets to the Jungfraujoch with this pass. */
function jochItem(
  product: Product,
  person: Person,
  season: Season,
  tier?: number,
): LineItem | null {
  const joch = product.coverage.joch;

  if (joch.kind === 'included') return null;
  if (joch.kind === 'topTicket' && (tier ?? Infinity) >= joch.fromDays) {
    const free =
      person.age === 'infant' || (joch.kidsFree && person.age === 'child');

    return {
      key: 'topTicket',
      productId: product.id,
      price: free ? 0 : joch.price,
      confidence: product.confidence,
      why: free ? ['kidsFree'] : [],
    };
  }

  return jochTicket(person, season);
}

function covers(product: Product, needs: Needs, trip: Trip) {
  const { coverage } = product;

  if (product.residentsOnly && !trip.residents) return false;
  if (needs.ski && !coverage.ski) return false;
  if (needs.alps && !coverage.alps) return false;
  if (needs.lifts && !coverage.lifts) return false;

  return true;
}

function option(id: string, items: LineItem[], product?: Product): Option {
  return {
    id,
    items,
    total: items.reduce((sum, item) => sum + item.price, 0),
    terms: product ? product.terms : [],
    confidence: worst(...items.map((item) => item.confidence)),
  };
}

/** Every way for one person to do what they want, cheapest first. */
export function optionsFor(
  person: Person,
  trip: Trip,
  season: Season,
): Option[] {
  const needs = needsOf(person.activities);

  if (person.activities.length === 0) return [option('nothing', [])];
  // Under 6 ride and ski free, with every pass and ticket
  if (person.age === 'infant') {
    return [
      option('infant', [
        {
          key: 'infant',
          price: 0,
          confidence: 'confirmed',
          why: ['infantFree'],
        },
      ]),
    ];
  }

  const options: Option[] = [];

  // Only the Jungfraujoch: a ticket, no pass
  if (needs.joch && !needs.ski && !needs.lifts && !needs.alps) {
    options.push(option('jochTicket', [jochTicket(person, season)]));
  }

  for (const product of season.products) {
    if (!covers(product, needs, trip)) continue;

    const tiers: (number | undefined)[] =
      product.kind === 'days'
        ? tiersFor(product, trip.days, needs)
        : [undefined];

    for (const tier of tiers) {
      const pass = passPrice(product, person, trip, tier);

      if (!pass) continue;

      const items = [pass];

      if (needs.joch) {
        const joch = jochItem(product, person, season, tier);

        if (joch) items.push(joch);
        else pass.why.push('jochIncluded');
      }
      options.push(
        option(tier ? `${product.id}-${tier}` : product.id, items, product),
      );
    }
  }

  return options.sort(
    (a, b) =>
      a.total - b.total ||
      RANK[a.confidence] - RANK[b.confidence] ||
      a.items.length - b.items.length,
  );
}

/** What no product can give this person, with this trip. */
export function blockedFor(
  person: Person,
  trip: Trip,
  season: Season,
): Activity[] {
  return person.activities.filter(
    (activity) =>
      optionsFor({ ...person, activities: [activity] }, trip, season).length ===
      0,
  );
}

/**
 * Children ski free on Saturdays: up to three children (6-15) get a free day
 * pass for each adult who buys a day pass at the list price. Switches adults
 * to the day pass when the free children save more than it costs.
 */
function saturdayKids(results: PersonResult[], trip: Trip) {
  if (trip.days !== 1 || !trip.saturday) return;

  const freeOption = (result: PersonResult) =>
    result.options.find((o) => o.items[0]?.productId === 'skipass');
  const adults = results
    .filter((r) => r.person.age === 'adult' && freeOption(r))
    .map((r) => ({ r, extra: freeOption(r)!.total - (r.chosen?.total ?? 0) }))
    .sort((a, b) => a.extra - b.extra);
  const kids = results
    .filter((r) => r.person.age === 'child' && freeOption(r))
    .map((r) => {
      const day = freeOption(r)!;
      const free = day.total - day.items[0]!.price;

      return { r, day, saving: (r.chosen?.total ?? 0) - free };
    })
    .filter((kid) => kid.saving > 0)
    .sort((a, b) => b.saving - a.saving);

  let best = { n: 0, gain: 0 };

  for (let n = 1; n <= adults.length; n++) {
    const cost = adults.slice(0, n).reduce((sum, a) => sum + a.extra, 0);
    const saved = kids
      .slice(0, n * 3)
      .reduce((sum, kid) => sum + kid.saving, 0);

    if (saved - cost > best.gain) best = { n, gain: saved - cost };
  }
  if (best.n === 0) return;

  for (const { r } of adults.slice(0, best.n)) {
    const day = freeOption(r)!;

    r.chosen = day;
    day.items[0]!.why.push('saturdayPayer');
  }
  for (const { r, day } of kids.slice(0, best.n * 3)) {
    const [pass, ...rest] = day.items;
    const items = [
      { ...pass!, price: 0, why: [...pass!.why, 'saturdayFree'] },
      ...rest,
    ];
    const free = option(`${day.id}-saturday`, items);

    free.terms = day.terms;
    r.options = [free, ...r.options];
    r.chosen = free;
  }
}

/** The whole party, without hints. */
export function price(party: Party, season: Season): Omit<Result, 'hints'> {
  const people = party.people.map((person): PersonResult => {
    const options = optionsFor(person, party.trip, season);

    return {
      person,
      options,
      chosen: options[0] ?? null,
      blocked: options.length ? [] : blockedFor(person, party.trip, season),
    };
  });

  saturdayKids(people, party.trip);

  return {
    people,
    total: people.reduce((sum, r) => sum + (r.chosen?.total ?? 0), 0),
  };
}

/** Is everyone's wish possible? Hints compare only possible parties. */
function possible(result: Omit<Result, 'hints'>) {
  return result.people.every((r) => r.chosen !== null);
}

/**
 * Kung-fu moves: what changing one thing would save. Each is a what-if: the
 * party again with one change, and the difference in the total.
 */
export function hints(party: Party, season: Season): Hint[] {
  const base = price(party, season);

  if (!possible(base)) return [];

  const found: Hint[] = [];
  const tryIt = (
    key: string,
    change: Party,
    params: Record<string, string | number> = {},
  ) => {
    const other = price(change, season);

    if (!possible(other)) return;

    const saving = base.total - other.total;

    if (saving > 0) found.push({ key, params: { ...params, saving }, saving });
  };
  const withPeople = (people: Person[]): Party => ({ ...party, people });
  const withTrip = (trip: Partial<Trip>): Party => ({
    ...party,
    trip: { ...party.trip, ...trip },
  });

  // Give up one thing, one person
  for (const person of party.people) {
    // Giving up someone's only wish is staying at home: not a hint
    if (person.activities.length < 2) continue;
    for (const activity of person.activities) {
      tryIt(
        'dropActivity',
        withPeople(
          party.people.map((p) =>
            p.id === person.id
              ? { ...p, activities: p.activities.filter((a) => a !== activity) }
              : p,
          ),
        ),
        { person: person.id, activity },
      );
    }
  }

  // Give up one thing, everyone
  for (const activity of ['joch', 'alps'] as Activity[]) {
    const who = party.people.filter((p) => p.activities.includes(activity));

    if (who.length < 2) continue;
    tryIt(
      'dropActivityAll',
      withPeople(
        party.people.map((p) => ({
          ...p,
          activities: p.activities.filter((a) => a !== activity),
        })),
      ),
      { activity, count: who.length },
    );
  }

  if (!party.trip.advanceSale) {
    tryIt('advanceSale', withTrip({ advanceSale: true }), {
      date: season.advanceSaleUntil,
    });
  }
  if (party.trip.highSeason)
    tryIt('lowSeason', withTrip({ highSeason: false }));
  if (party.trip.days === 1 && !party.trip.saturday) {
    tryIt('saturday', withTrip({ saturday: true }));
  }

  // A travel card someone doesn't have
  for (const person of party.people) {
    if (person.card !== 'none' || person.age === 'infant') continue;
    tryIt(
      'halfFare',
      withPeople(
        party.people.map((p) =>
          p.id === person.id ? { ...p, card: 'halfFare' } : p,
        ),
      ),
      { person: person.id },
    );
  }

  // A whole season can be cheaper than many days
  if (party.trip.days >= 5) tryIt('wholeSeason', withTrip({ days: 0 }));

  return found.sort((a, b) => b.saving - a.saving).slice(0, 6);
}

export function compute(party: Party, season: Season): Result {
  return { ...price(party, season), hints: hints(party, season) };
}
