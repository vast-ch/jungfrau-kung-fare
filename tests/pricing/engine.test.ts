import assert from 'node:assert/strict';
import { describe, test } from 'node:test';

import {
  blockedFor,
  compute,
  hints,
  optionsFor,
  price,
  tiersFor,
  worst,
} from '../../app/pricing/engine.ts';
import { party, person, season, trip } from './helpers.ts';

import type { DaysProduct } from '../../app/pricing/types.ts';

const product = (id: string) => season.products.find((p) => p.id === id)!;
const best = (...args: Parameters<typeof optionsFor>) =>
  optionsFor(...args)[0]!;
const ids = (...args: Parameters<typeof optionsFor>) =>
  optionsFor(...args).map((o) => `${o.id}:${o.total}`);

describe('tiers', () => {
  const skipass = product('skipass') as DaysProduct;
  const needs = { ski: true, lifts: false, joch: false, alps: false };

  test('the smallest pass that fits', () => {
    assert.deepEqual(tiersFor(skipass, 3, needs), [3]);
    assert.deepEqual(tiersFor(skipass, 16, needs), [20]);
    assert.deepEqual(tiersFor(skipass, 21, needs), [30]);
  });

  test('no day pass longer than the price list, none for the season', () => {
    assert.deepEqual(tiersFor(skipass, 31, needs), []);
    assert.deepEqual(tiersFor(skipass, 0, needs), []);
  });

  test('with the Joch, also the smallest that unlocks the Top Ticket', () => {
    assert.deepEqual(tiersFor(skipass, 1, { ...needs, joch: true }), [1, 3]);
    assert.deepEqual(tiersFor(skipass, 4, { ...needs, joch: true }), [4]);
  });
});

describe('one person', () => {
  test('an adult skiing 3 days: the Skipass Jungfrau', () => {
    const o = best(person('adult', ['ski']), trip(), season);

    assert.equal(o.id, 'skipass-3');
    assert.equal(o.total, 232);
    assert.equal(o.confidence, 'confirmed');
  });

  test('high season costs adults more, not youth or children', () => {
    const high = trip({ highSeason: true });

    assert.equal(best(person('adult', ['ski']), high, season).total, 244);
    assert.ok(
      best(person('adult', ['ski']), high, season).items[0]!.why.includes(
        'highSeason',
      ),
    );
    assert.equal(best(person('youth', ['ski']), high, season).total, 131);
    assert.equal(best(person('child', ['ski']), high, season).total, 105);
  });

  test('every age band of the Skipass Jungfrau, 7 days', () => {
    const t = trip({ days: 7 });

    assert.equal(best(person('adult', ['ski']), t, season).total, 450);
    assert.equal(best(person('youth', ['ski']), t, season).total, 271);
    // A kid's AlpsPass in the advance sale (199) beats 7 days (204)
    assert.equal(
      best(person('child', ['ski']), t, season).id,
      'alpspass-season',
    );
    assert.ok(
      ids(person('child', ['ski']), t, season).includes('skipass-7:204'),
    );
  });

  test('under 6: free, whatever they want', () => {
    const o = best(person('infant', ['ski', 'joch', 'alps']), trip(), season);

    assert.equal(o.id, 'infant');
    assert.equal(o.total, 0);
  });

  test('nothing wanted, nothing to pay', () => {
    const o = best(person('adult', []), trip(), season);

    assert.equal(o.id, 'nothing');
    assert.equal(o.total, 0);
  });

  test('sledging 2 days: the Winter Hiking and Sledging Pass', () => {
    assert.equal(
      best(person('adult', ['sledge']), trip({ days: 2 }), season).total,
      120,
    );
  });

  test('sledging 8 days: no sledging pass that long, the next best', () => {
    const options = ids(person('adult', ['sledge']), trip({ days: 8 }), season);

    assert.ok(!options.some((o) => o.startsWith('sledging')));
    assert.equal(options[0], 'travel-8:330');
  });

  test('a hiker with a Half Fare card: the reduced Travel Pass', () => {
    const o = best(person('adult', ['hike'], 'halfFare'), trip(), season);

    assert.equal(o.id, 'travel-3');
    assert.equal(o.total, 165);
    assert.equal(o.confidence, 'estimate');
    assert.ok(o.items[0]!.why.includes('reduced'));
  });

  test('the reduced price is for the cards that give it only', () => {
    // A GA gives the reduced Unlimited, a Swiss Travel Pass doesn't
    const season0 = trip({ days: 0 });

    assert.equal(
      best(person('adult', ['sledge', 'joch'], 'ga'), season0, season).total,
      399,
    );
    assert.equal(
      best(person('adult', ['sledge', 'joch'], 'stp'), season0, season).total,
      449,
    );
  });

  test('children: CHF 30 for the whole Unlimited winter', () => {
    const o = best(
      person('child', ['sledge', 'joch']),
      trip({ days: 0 }),
      season,
    );

    assert.equal(o.id, 'unlimited');
    assert.equal(o.total, 30);
    assert.ok(o.items[0]!.why.includes('jochIncluded'));
  });

  test('youth pay the adult price for the Unlimited', () => {
    const o = optionsFor(
      person('youth', ['sledge', 'joch']),
      trip({ days: 0 }),
      season,
    ).find((o) => o.id === 'unlimited')!;

    assert.equal(o.total, 449);
  });
});

describe('the Jungfraujoch', () => {
  test('only the Joch: a ticket, no pass', () => {
    const o = best(person('adult', ['joch']), trip({ days: 1 }), season);

    assert.equal(o.id, 'jochTicket');
    assert.equal(o.confidence, 'estimate');
  });

  test('ski 3 days and the Joch: the Top Ticket for CHF 63', () => {
    const o = best(person('adult', ['ski', 'joch']), trip(), season);

    assert.deepEqual(
      o.items.map((i) => [i.key, i.price]),
      [
        ['pass', 232],
        ['topTicket', 63],
      ],
    );
  });

  test('ski 2 days and the Joch: a 3-day pass if that is cheaper', () => {
    const options = ids(
      person('adult', ['ski', 'joch']),
      trip({ days: 2 }),
      season,
    );

    // 2 days + Joch ticket (156 + 130) vs 3 days + Top Ticket (232 + 63)
    assert.equal(options[0], 'skipass-2:286');
    assert.ok(options.includes('skipass-3:295'));
  });

  test('a longer pass is marked as such', () => {
    const o = optionsFor(
      person('adult', ['ski', 'joch']),
      trip({ days: 2 }),
      season,
    ).find((o) => o.id === 'skipass-3')!;

    assert.ok(o.items[0]!.why.includes('biggerTier'));
  });

  test('kids ride the Travel Pass connecting ticket free', () => {
    const o = optionsFor(
      person('child', ['hike', 'joch']),
      trip(),
      season,
    ).find((o) => o.id === 'travel-3')!;

    assert.equal(o.total, 30);
  });
});

describe('residents and the advance sale', () => {
  test("the residents' pass only for residents", () => {
    const skier = person('adult', ['ski']);

    assert.ok(
      !ids(skier, trip({ days: 0 }), season).some((o) =>
        o.startsWith('residents'),
      ),
    );
    assert.equal(
      best(skier, trip({ days: 0, residents: true }), season).id,
      'residents',
    );
  });

  test("residents' prices, advance sale and later", () => {
    const t = { days: 0, residents: true };

    assert.equal(best(person('adult', ['ski']), trip(t), season).total, 570);
    assert.equal(
      best(person('adult', ['ski']), trip({ ...t, advanceSale: false }), season)
        .total,
      630,
    );
    assert.equal(best(person('youth', ['ski']), trip(t), season).total, 199);
    assert.equal(best(person('child', ['ski']), trip(t), season).total, 99);
    assert.equal(
      best(person('adult', ['ski']), trip(t), season).confidence,
      'unconfirmed',
    );
  });

  test('other ski resorts: only the AlpsPass', () => {
    const o = best(person('adult', ['ski', 'alps']), trip(), season);

    assert.equal(o.id, 'alpspass-season');
    assert.equal(o.total, 949);
    assert.equal(
      best(
        person('adult', ['ski', 'alps']),
        trip({ advanceSale: false }),
        season,
      ).total,
      1249,
    );
  });

  test('a residents skier: from 11 days the season pass beats days', () => {
    const skier = person('adult', ['ski']);

    assert.equal(
      best(skier, trip({ days: 10, residents: true }), season).id,
      'skipass-10',
    );
    assert.equal(
      best(skier, trip({ days: 11, residents: true }), season).id,
      'residents',
    );
  });
});

describe('impossible wishes', () => {
  test('a whole season of skiing and the Joch: still possible', () => {
    assert.ok(
      optionsFor(person('adult', ['ski', 'joch']), trip({ days: 0 }), season)
        .length > 0,
    );
  });

  test('sledging for 31 days is nothing', () => {
    // A days product over the list's end, no season product asked for
    assert.deepEqual(
      blockedFor(person('adult', ['sledge']), trip({ days: 31 }), season),
      [],
    );
  });
});

describe('the party', () => {
  test('the family from the brief, 3 days', () => {
    const result = price(
      party([
        person('adult', ['hike', 'joch'], 'halfFare'),
        person('adult', ['ski']),
        person('infant', ['sledge']),
        person('infant', ['ski']),
        person('youth', ['ski', 'joch']),
      ]),
      season,
    );

    assert.deepEqual(
      result.people.map((r) => r.chosen!.total),
      [228, 232, 0, 0, 194],
    );
    assert.equal(result.total, 654);
  });

  test('Saturday: three kids ski free with one adult day pass', () => {
    const result = price(
      party(
        [
          person('adult', ['ski']),
          person('child', ['ski']),
          person('child', ['sledge']),
          person('child', ['ski']),
          person('child', ['ski']),
        ],
        { days: 1, saturday: true },
      ),
      season,
    );
    const totals = result.people.map((r) => r.chosen!.total);

    assert.equal(totals[0], 79);
    // The three skiers go free; the sledger pays the sledging pass
    assert.equal(totals.filter((t) => t === 0).length, 3);
    assert.equal(totals[2], 30);
    assert.equal(result.total, 79 + 30);
  });

  test('Saturday: an adult switches to the day pass when it pays off', () => {
    // The hiker's cheapest is the sledging pass (61), the ski pass costs 79,
    // but it gets two kids 38 each for free
    const result = price(
      party(
        [
          person('adult', ['hike']),
          person('child', ['ski']),
          person('child', ['ski']),
        ],
        { days: 1, saturday: true },
      ),
      season,
    );

    assert.equal(result.people[0]!.chosen!.id, 'skipass-1');
    assert.equal(result.total, 79);
  });

  test('not on a Saturday, nobody is free', () => {
    const result = price(
      party([person('adult', ['ski']), person('child', ['ski'])], {
        days: 1,
      }),
      season,
    );

    assert.equal(result.total, 79 + 38);
  });

  test('no Saturday deal for multi-day passes', () => {
    const result = price(
      party([person('adult', ['ski']), person('child', ['ski'])], {
        days: 2,
        saturday: true,
      }),
      season,
    );

    assert.equal(result.total, 156 + 75);
  });
});

describe('hints', () => {
  test('giving up the Joch, for one and for all', () => {
    const p = party([
      person('adult', ['ski', 'joch']),
      person('adult', ['ski', 'joch']),
    ]);
    const found = hints(p, season);
    const all = found.find((h) => h.key === 'dropActivityAll')!;

    assert.equal(all.saving, 126);
    assert.equal(all.params['activity'], 'joch');
    assert.ok(found.some((h) => h.key === 'dropActivity' && h.saving === 63));
  });

  test('no hint to give up the only wish', () => {
    const found = hints(party([person('adult', ['ski'])]), season);

    assert.ok(!found.some((h) => h.key === 'dropActivity'));
  });

  test('the advance sale', () => {
    const found = hints(
      party([person('adult', ['ski', 'alps'])], { advanceSale: false }),
      season,
    );

    assert.equal(found.find((h) => h.key === 'advanceSale')!.saving, 300);
  });

  test('low season', () => {
    const found = hints(
      party([person('adult', ['ski'])], { highSeason: true }),
      season,
    );

    assert.equal(found.find((h) => h.key === 'lowSeason')!.saving, 12);
  });

  test('come on a Saturday', () => {
    const found = hints(
      party([person('adult', ['ski']), person('child', ['ski'])], { days: 1 }),
      season,
    );

    assert.equal(found.find((h) => h.key === 'saturday')!.saving, 38);
  });

  test('a Half Fare card', () => {
    const found = hints(
      party([person('adult', ['sledge', 'joch'])], { days: 0 }),
      season,
    );

    assert.equal(found.find((h) => h.key === 'halfFare')!.saving, 50);
  });

  test('season passes compete with day passes, no hint needed', () => {
    // 7 days of sledging and the Joch: the CHF 30 Unlimited for the winter
    const o = best(
      person('child', ['sledge', 'joch']),
      trip({ days: 7 }),
      season,
    );

    assert.equal(o.id, 'unlimited');
    assert.equal(o.total, 30);
  });

  test('biggest saving first, at most six', () => {
    const found = compute(
      party(
        [
          person('adult', ['ski', 'joch', 'hike']),
          person('adult', ['ski', 'joch', 'sledge']),
          person('youth', ['ski', 'joch']),
        ],
        { highSeason: true, advanceSale: false },
      ),
      season,
    ).hints;

    assert.ok(found.length <= 6);
    for (let i = 1; i < found.length; i++) {
      assert.ok(found[i - 1]!.saving >= found[i]!.saving);
    }
  });
});

test('worst confidence wins', () => {
  assert.equal(worst(), 'confirmed');
  assert.equal(worst('confirmed', 'estimate', 'unconfirmed'), 'estimate');
  assert.equal(worst('confirmed', 'unconfirmed'), 'unconfirmed');
});
