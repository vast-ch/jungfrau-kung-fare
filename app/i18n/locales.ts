// The languages of the site: the four of Switzerland, and those of the guests
// who sleep in Interlaken most (README, "Languages"). Each one is a file in
// translations/, its code the file's name.

export interface Locale {
  code: string;
  /** The language's name, in itself. */
  name: string;
  dir: 'ltr' | 'rtl';
}

export const LOCALES: Locale[] = [
  { code: 'en', name: 'English', dir: 'ltr' },
  { code: 'de', name: 'Deutsch', dir: 'ltr' },
  { code: 'fr', name: 'Français', dir: 'ltr' },
  { code: 'it', name: 'Italiano', dir: 'ltr' },
  { code: 'ko', name: '한국어', dir: 'ltr' },
  { code: 'zh-cn', name: '简体中文', dir: 'ltr' },
  { code: 'hi', name: 'हिन्दी', dir: 'ltr' },
  { code: 'ar', name: 'العربية', dir: 'rtl' },
  { code: 'ja', name: '日本語', dir: 'ltr' },
];

export const DEFAULT_LOCALE = 'en';

const files = import.meta.glob<Record<string, unknown>>(
  '../../translations/*.json',
  { eager: true, import: 'default' },
);

/** { a: { b: 'x' } } -> { 'a.b': 'x' }: ember-intl looks words up by the
 * whole key (its own build would flatten them; we load the JSON ourselves). */
export function flatten(
  tree: Record<string, unknown>,
  prefix = '',
  out: Record<string, string> = {},
): Record<string, string> {
  for (const [key, value] of Object.entries(tree)) {
    if (value && typeof value === 'object') {
      flatten(value as Record<string, unknown>, `${prefix}${key}.`, out);
    } else {
      out[`${prefix}${key}`] = String(value);
    }
  }

  return out;
}

/** Every language's words, by code. */
export const TRANSLATIONS: Record<string, Record<string, string>> =
  Object.fromEntries(
    Object.entries(files).map(([path, messages]) => [
      path.replace(/^.*\/(.+)\.json$/, '$1'),
      flatten(messages),
    ]),
  );

/** The best of our languages for a browser's list (`navigator.languages`). */
export function pickLocale(wanted: readonly string[]): string {
  for (const tag of wanted) {
    const lower = tag.toLowerCase();
    const exact = LOCALES.find((l) => l.code === lower);

    if (exact) return exact.code;

    const base = lower.split('-')[0];
    // Chinese: only Simplified so far, for zh, zh-CN, zh-Hans, zh-SG
    const loose = LOCALES.find((l) => l.code.split('-')[0] === base);

    if (loose) return loose.code;
  }

  return DEFAULT_LOCALE;
}

export function localeOf(code: string): Locale {
  return LOCALES.find((l) => l.code === code) ?? LOCALES[0]!;
}
