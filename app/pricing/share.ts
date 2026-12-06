import type { Activity, AgeBand, Card, Party, Person, Trip } from './types.ts';

// A party in a URL, short enough to send in a chat:
//   ?who=A-SJ-h.C-L.I&trip=3.hs&names=Mum,Dad
// who: one person per dot, age letter, activities, travel card letter.
// trip: days (0 = season), then flags: h high season, s Saturday,
// r residents, a advance sale.

const AGE: Record<AgeBand, string> = {
  adult: 'A',
  youth: 'Y',
  child: 'C',
  infant: 'I',
};
const ACTIVITY: Record<Activity, string> = {
  ski: 'S',
  sledge: 'L',
  hike: 'H',
  joch: 'J',
  alps: 'X',
};
const CARD: Record<Card, string> = {
  none: '',
  halfFare: 'h',
  ga: 'g',
  stp: 's',
  summerPass: 'u',
};
const FLAGS: [keyof Trip, string][] = [
  ['highSeason', 'h'],
  ['saturday', 's'],
  ['residents', 'r'],
  ['advanceSale', 'a'],
];

const invert = <K extends string>(map: Record<K, string>) =>
  Object.fromEntries(Object.entries(map).map(([k, v]) => [v, k])) as Record<
    string,
    K
  >;

export function encodeParty(party: Party): Record<string, string> {
  const who = party.people
    .map((p) =>
      [
        AGE[p.age],
        p.activities.map((a) => ACTIVITY[a]).join(''),
        CARD[p.card],
      ]
        .join('-')
        .replace(/-+$/, ''),
    )
    .join('.');
  const trip =
    `${party.trip.days}.` +
    FLAGS.filter(([key]) => party.trip[key])
      .map(([, flag]) => flag)
      .join('');
  const params: Record<string, string> = { who, trip };

  if (party.people.some((p) => p.name)) {
    params['names'] = party.people.map((p) => p.name.replace(/,/g, ' ')).join(',');
  }

  return params;
}

/** The party in a URL's params, or null when there is none (or it's broken). */
export function decodeParty(
  params: URLSearchParams,
  defaults: Trip,
): Party | null {
  const who = params.get('who');
  const tripParam = params.get('trip');

  if (who === null) return null;

  const ages = invert(AGE);
  const activities = invert(ACTIVITY);
  const cards = invert(CARD);
  const names = (params.get('names') ?? '').split(',');
  const people: Person[] = [];

  for (const [index, part] of (who ? who.split('.') : []).entries()) {
    const [age = '', acts = '', card = ''] = part.split('-');

    if (!ages[age]) return null;
    people.push({
      id: `p${index + 1}`,
      name: names[index] ?? '',
      age: ages[age],
      activities: [...acts]
        .map((letter) => activities[letter])
        .filter((a): a is Activity => a !== undefined),
      card: cards[card] ?? 'none',
    });
  }

  const trip = { ...defaults };

  if (tripParam) {
    const [days = '', flags = ''] = tripParam.split('.');
    const parsed = Number.parseInt(days, 10);

    if (Number.isFinite(parsed) && parsed >= 0 && parsed <= 30) trip.days = parsed;
    for (const [key, flag] of FLAGS) {
      (trip[key] as boolean) = flags.includes(flag);
    }
  }

  return { trip, people };
}
