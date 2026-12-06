// The words of the pricing world. Nothing here knows about Ember: the engine
// is plain functions over plain data, so it is easy to test and to reuse for
// the summer passes.

/** Age bands as the Jungfraubahnen sell them. Seniors pay the adult price. */
export type AgeBand = 'infant' | 'child' | 'youth' | 'adult';

export const AGE_BANDS: AgeBand[] = ['adult', 'youth', 'child', 'infant'];

/**
 * What a person wants to do. `lifts` covers sledging and winter hiking: both
 * need the same trains and lifts up the mountain.
 */
export type Activity = 'ski' | 'sledge' | 'hike' | 'joch' | 'alps';

export const ACTIVITIES: Activity[] = ['ski', 'sledge', 'hike', 'joch', 'alps'];

/** Travel cards a person may already have. */
export type Card = 'none' | 'halfFare' | 'ga' | 'stp' | 'summerPass';

export const CARDS: Card[] = ['none', 'halfFare', 'ga', 'stp', 'summerPass'];

/** How sure we are about a price or a rule. */
export type Confidence = 'confirmed' | 'unconfirmed' | 'estimate';

export interface Person {
  id: string;
  name: string;
  age: AgeBand;
  activities: Activity[];
  card: Card;
}

/** `days` is 0 for "the whole season". */
export interface Trip {
  days: number;
  highSeason: boolean;
  saturday: boolean;
  residents: boolean;
  /** Buying in the advance sale (until 15.12.2026 for winter 2026/27). */
  advanceSale: boolean;
}

export interface Party {
  trip: Trip;
  people: Person[];
}

/** A price per age band; `null` means the product isn't sold to that band. */
export type BandPrices = Record<AgeBand, number | null>;

/** How a product reaches the Jungfraujoch. */
export type JochAccess =
  | { kind: 'included' }
  | { kind: 'topTicket'; price: number; fromDays: number; kidsFree?: boolean }
  | { kind: 'none' };

export interface Coverage {
  ski: boolean;
  /** Sledging runs and winter hiking trails: the lifts and trains up. */
  lifts: Confidence | false;
  /** Ski areas outside the Jungfrau Region (Adelboden, Engelberg, ...). */
  alps: boolean;
  joch: JochAccess;
}

interface ProductBase {
  id: string;
  /** The official name, not translated. */
  name: string;
  url: string;
  coverage: Coverage;
  residentsOnly?: boolean;
  /** Translation keys of the small print, `terms.<key>` in translations. */
  terms: string[];
  confidence: Confidence;
}

/** Sold per number of days; a tier is the smallest pass that fits. */
export interface DaysProduct extends ProductBase {
  kind: 'days';
  /** days -> prices; high-season adult prices in `adultHigh`. */
  tiers: Record<number, BandPrices & { adultHigh?: number }>;
  /** Reduced adult price with these cards, per tier. */
  reduced?: { cards: Card[]; tiers: Record<number, number> };
  /** One-day passes: children ski free on Saturdays with a paying adult. */
  saturdayKidsFree?: boolean;
}

/** One price for the whole season. */
export interface SeasonProduct extends ProductBase {
  kind: 'season';
  advance?: BandPrices;
  regular: BandPrices;
  reduced?: { cards: Card[]; price: number };
}

export type Product = DaysProduct | SeasonProduct;

export interface Season {
  id: string;
  /** For the header: "Winter 2026/27". */
  name: string;
  advanceSaleUntil: string;
  highSeason: string;
  products: Product[];
  /** The Jungfraujoch without any pass: a regular ticket, per person. */
  jochTicket: { prices: BandPrices; confidence: Confidence; url: string };
}

/** One line on the bill. */
export interface LineItem {
  key: string;
  productId?: string;
  /** For a days product: the tier bought (may be more than the trip). */
  days?: number;
  price: number;
  confidence: Confidence;
  /** Why the price is what it is: translation keys under `why.` */
  why: string[];
}

export interface Option {
  id: string;
  items: LineItem[];
  total: number;
  terms: string[];
  confidence: Confidence;
}

export interface PersonResult {
  person: Person;
  /** Every way to do what they want, cheapest first; empty: impossible. */
  options: Option[];
  chosen: Option | null;
  /** Activities no product can give them, with this trip. */
  blocked: Activity[];
}

export interface Hint {
  key: string;
  params: Record<string, string | number>;
  saving: number;
}

export interface Result {
  people: PersonResult[];
  total: number;
  hints: Hint[];
}
