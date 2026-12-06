import type { BandPrices, Season } from '../types.ts';

// Winter 2026/27 in the Jungfrau Region. Every number comes from the source in
// `url`, checked on 05.12.2026 for the Adventuring Míša post "Jungfrau Region
// winter passes 2026/27 compared". Where nothing is published, the product or
// the rule says so with `confidence`.

const free = 0;

// Skipass Jungfrau, price list 2026/27 (PDF): adults, adults in high season,
// youth 16-19, children 6-15. Under 6 ski free.
const skipass: Record<number, [number, number, number, number]> = {
  1: [79, 83, 45, 38],
  2: [156, 164, 88, 75],
  3: [232, 244, 131, 105],
  4: [299, 314, 174, 135],
  5: [354, 372, 217, 161],
  6: [404, 424, 247, 183],
  7: [450, 473, 271, 204],
  8: [485, 509, 295, 220],
  9: [520, 546, 318, 236],
  10: [554, 582, 338, 251],
  11: [587, 616, 354, 267],
  12: [617, 648, 374, 280],
  13: [646, 678, 389, 293],
  14: [670, 704, 406, 304],
  15: [697, 732, 418, 316],
  20: [763, 801, 452, 346],
  30: [834, 876, 488, 378],
};

// Winter Hiking and Sledging Pass, 1-7 days, same columns
const sledging: Record<number, [number, number, number, number]> = {
  1: [61, 64, 44, 30],
  2: [120, 126, 87, 58],
  3: [176, 185, 130, 83],
  4: [214, 225, 163, 102],
  5: [246, 258, 187, 116],
  6: [272, 286, 207, 130],
  7: [296, 311, 226, 141],
};

// Jungfrau Travel Pass: adults, adults reduced. Children 6-15 pay CHF 30.
// Published until 12.12.2026 only: the winter price is an estimate.
const travelPass: Record<number, [number, number]> = {
  3: [210, 165],
  4: [235, 180],
  5: [270, 210],
  6: [290, 225],
  7: [310, 240],
  8: [330, 255],
};

function tiers(table: Record<number, [number, number, number, number]>) {
  return Object.fromEntries(
    Object.entries(table).map(([days, [adult, adultHigh, youth, child]]) => [
      Number(days),
      { adult, adultHigh, youth, child, infant: free },
    ]),
  );
}

function band(
  adult: number,
  youth: number,
  child: number,
  infant: number | null = free,
): BandPrices {
  return { adult, youth, child, infant };
}

const topTicket = (fromDays: number, kidsFree = false) =>
  ({ kind: 'topTicket', price: 63, fromDays, kidsFree }) as const;

export const winter202627: Season = {
  id: 'winter-2026-27',
  name: 'Winter 2026/27',
  advanceSaleUntil: '2026-12-15',
  highSeason: '19.12.2026-03.01.2027, 30.01.-28.02.2027',
  products: [
    {
      id: 'residents',
      kind: 'season',
      name: 'Saisonabo für Einheimische',
      url: 'https://adventuring-misa.pudr.com/2026-12-05-jungfrau-ski-pass-locals-2026-27',
      residentsOnly: true,
      coverage: {
        ski: true,
        lifts: 'confirmed',
        alps: false,
        joch: topTicket(0),
      },
      advance: band(570, 199, 99),
      regular: band(630, 259, 159),
      terms: [
        'residentsCard',
        'residentsCounter',
        'residentsUnpublished',
        'photo',
      ],
      confidence: 'unconfirmed',
    },
    {
      id: 'alpspass-season',
      kind: 'season',
      name: 'AlpsPass season pass',
      url: 'https://www.alpspass.ski/en',
      coverage: {
        ski: true,
        lifts: 'confirmed',
        alps: true,
        joch: topTicket(0),
      },
      advance: band(949, 299, 199),
      regular: band(1249, 499, 399),
      terms: ['alpsResorts', 'noRefundWeather', 'photo'],
      confidence: 'confirmed',
    },
    {
      id: 'alpspass-annual',
      kind: 'season',
      name: 'AlpsPass annual pass',
      url: 'https://www.alpspass.ski/en',
      coverage: {
        ski: true,
        lifts: 'confirmed',
        alps: true,
        joch: topTicket(0),
      },
      advance: band(1149, 399, 249),
      regular: band(1499, 599, 449),
      terms: ['alpsResorts', 'alpsAnnual', 'noRefundWeather', 'photo'],
      confidence: 'confirmed',
    },
    {
      id: 'skipass',
      kind: 'days',
      name: 'Skipass Jungfrau',
      url: 'https://www.jungfrau.ch/en-gb/jungfrau-ski-region/buy-skipass/',
      coverage: {
        ski: true,
        lifts: 'confirmed',
        alps: false,
        joch: topTicket(3),
      },
      tiers: tiers(skipass),
      saturdayKidsFree: true,
      terms: [
        'highSeasonAdults',
        'schilthornUphill',
        'swissPassCard',
        'cancelDayBefore',
      ],
      confidence: 'confirmed',
    },
    {
      id: 'sledging',
      kind: 'days',
      name: 'Winter Hiking and Sledging Pass',
      url: 'https://www.jungfrau.ch/en-gb/jungfrau-ski-region/jungfrau-region-hiking-sledging-pass/',
      coverage: {
        ski: false,
        lifts: 'confirmed',
        alps: false,
        joch: topTicket(3),
      },
      tiers: tiers(sledging),
      terms: [
        'noSkiing',
        'bussalp2Days',
        'noFamilyCard',
        'nightRun',
        'cancelDayBefore',
      ],
      confidence: 'confirmed',
    },
    {
      id: 'unlimited',
      kind: 'season',
      name: 'Unlimited Jungfrau Winter Pass',
      url: 'https://www.jungfrau.ch/en-gb/jungfrau-ski-region/unlimited-jungfrau-winter-pass/',
      coverage: {
        ski: false,
        lifts: 'confirmed',
        alps: false,
        joch: { kind: 'included' },
      },
      // Youth 16-19 isn't listed: they pay the adult price
      regular: band(449, 449, 30),
      reduced: { cards: ['halfFare', 'ga', 'summerPass'], price: 399 },
      terms: ['noSkiing', 'noCommuting', 'photo', 'showCard', 'familyCardOk'],
      confidence: 'confirmed',
    },
    {
      id: 'travel',
      kind: 'days',
      name: 'Jungfrau Travel Pass',
      url: 'https://www.jungfrau.ch/en-gb/jungfrau-travel-pass/',
      coverage: {
        ski: false,
        lifts: 'confirmed',
        alps: false,
        joch: topTicket(0, true),
      },
      tiers: Object.fromEntries(
        Object.entries(travelPass).map(([days, [adult]]) => [
          Number(days),
          { adult, youth: adult, child: 30, infant: free },
        ]),
      ),
      reduced: {
        cards: ['halfFare', 'ga', 'stp'],
        tiers: Object.fromEntries(
          Object.entries(travelPass).map(([days, [, reduced]]) => [
            Number(days),
            reduced,
          ]),
        ),
      },
      terms: [
        'noSkiing',
        'travelPricesOld',
        'noBussalp',
        'boats',
        'jochKidsFree',
      ],
      confidence: 'estimate',
    },
  ],
  // jungfrau.ch: "from CHF 129.60" from Grindelwald Terminal; nothing for
  // Interlaken Ost in winter, children or discount cards. An estimate.
  jochTicket: {
    prices: band(130, 130, 65),
    confidence: 'estimate',
    url: 'https://www.jungfrau.ch/en-gb/jungfraujoch-top-of-europe/buy-jungfraujoch-ticket/',
  },
};
