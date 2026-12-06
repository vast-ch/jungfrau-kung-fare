import assert from 'node:assert/strict';
import { test } from 'node:test';

import { decodeParty, encodeParty } from '../../app/pricing/share.ts';
import { party, person, trip } from './helpers.ts';

const decode = (query: string) =>
  decodeParty(new URLSearchParams(query), trip({ advanceSale: false }));

test('a party in a URL and back', () => {
  const people = [
    { ...person('adult', ['ski', 'joch'], 'halfFare'), name: 'Mum' },
    { ...person('child', ['sledge']), name: 'Kid, the small' },
    person('infant', []),
  ];
  const original = party(people, {
    days: 5,
    highSeason: true,
    residents: true,
  });
  const params = encodeParty(original);

  assert.equal(params['who'], 'A-SJ-h.C-L.I');
  assert.equal(params['trip'], '5.hra');

  const back = decode(new URLSearchParams(params).toString())!;

  assert.deepEqual(back.trip, original.trip);
  assert.deepEqual(
    back.people.map((p) => [p.name, p.age, p.activities, p.card]),
    [
      ['Mum', 'adult', ['ski', 'joch'], 'halfFare'],
      ['Kid  the small', 'child', ['sledge'], 'none'],
      ['', 'infant', [], 'none'],
    ],
  );
});

test('no names when nobody has one', () => {
  assert.equal(
    encodeParty(party([person('adult', ['ski'])]))['names'],
    undefined,
  );
});

test('no party in the URL', () => {
  assert.equal(decode(''), null);
  assert.equal(decode('lang=de'), null);
});

test('an empty party is a party', () => {
  assert.deepEqual(decode('who=&trip=3.')!.people, []);
});

test('a broken URL: no party, not a crash', () => {
  assert.equal(decode('who=Q-S'), null);
});

test('unknown letters are skipped, days out of range ignored', () => {
  const p = decode('who=A-SZ-q&trip=99.zz')!;

  assert.deepEqual(p.people[0]!.activities, ['ski']);
  assert.equal(p.people[0]!.card, 'none');
  assert.equal(p.trip.days, 3);
});

test('the whole season is day 0', () => {
  assert.equal(decode('who=A-S&trip=0.a')!.trip.days, 0);
});
