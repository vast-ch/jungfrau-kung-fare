import type { Activity, AgeBand, Card } from '../pricing/types.ts';

// The pictures of the words; the words are in translations/.
export const ACTIVITY_ICON: Record<Activity, string> = {
  ski: '⛷️',
  sledge: '🛷',
  hike: '🥾',
  joch: '🏔️',
  alps: '🎿',
};

export const AGE_ICON: Record<AgeBand, string> = {
  adult: '🧑',
  youth: '🧑‍🎤',
  child: '🧒',
  infant: '👶',
};

export const CARD_ICON: Record<Card, string> = {
  none: '🚫',
  halfFare: '½',
  ga: '🎫',
  stp: '🇨🇭',
  summerPass: '☀️',
};
