import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';

import { parse, TYPE } from '@formatjs/icu-messageformat-parser';

import { flatten, LOCALES, pickLocale } from '../../app/i18n/locales.ts';
import { winter202627 } from '../../app/pricing/seasons/winter-2026-27.ts';

const dir = join(import.meta.dirname, '../../translations');
const files = Object.fromEntries(
  readdirSync(dir).map((file) => [
    file.replace(/\.json$/, ''),
    flatten(
      JSON.parse(readFileSync(join(dir, file), 'utf8')) as Record<
        string,
        unknown
      >,
    ),
  ]),
);
const english = files['en']!;

type Element = ReturnType<typeof parse>[number];

/** The names of a message's arguments ({count}, {name}), deep in plurals. */
function argumentsOf(elements: Element[]): string[] {
  return elements.flatMap((element) => [
    ...('value' in element &&
    typeof element.value === 'string' &&
    element.type !== TYPE.literal
      ? [element.value]
      : []),
    ...('options' in element
      ? Object.values(element.options).flatMap((o) => argumentsOf(o.value))
      : []),
  ]);
}

test('a translation file for every language, and no other', () => {
  assert.deepEqual(
    Object.keys(files).sort(),
    LOCALES.map((l) => l.code).sort(),
  );
});

for (const [code, messages] of Object.entries(files)) {
  test(`${code}: the same words as English`, () => {
    assert.deepEqual(Object.keys(messages).sort(), Object.keys(english).sort());
  });

  test(`${code}: every message is valid ICU`, () => {
    for (const [key, message] of Object.entries(messages)) {
      assert.doesNotThrow(() => parse(message), `${code} ${key}`);
    }
  });

  test(`${code}: the same placeholders as English`, () => {
    const names = (message: string) => argumentsOf(parse(message)).sort();

    for (const [key, message] of Object.entries(messages)) {
      assert.deepEqual(
        [...new Set(names(message))],
        [...new Set(names(english[key]!))],
        `${code} ${key}`,
      );
    }
  });
}

test('every small print and reason the price list uses has words', () => {
  const terms = winter202627.products.flatMap((p) => p.terms);

  for (const term of terms) assert.ok(english[`terms.${term}`], term);
});

test('the browser language picks ours', () => {
  assert.equal(pickLocale(['de-CH', 'en']), 'de');
  assert.equal(pickLocale(['zh-Hans-CN']), 'zh-cn');
  assert.equal(pickLocale(['zh-TW']), 'zh-cn');
  assert.equal(pickLocale(['ar-AE']), 'ar');
  assert.equal(pickLocale(['cs-CZ']), 'cs');
  assert.equal(pickLocale(['pl-PL', 'en']), 'pl');
  assert.equal(pickLocale(['sv', 'fr-FR']), 'fr');
  assert.equal(pickLocale(['sv']), 'en');
  assert.equal(pickLocale([]), 'en');
});

test('Arabic runs right to left, the rest left to right', () => {
  for (const locale of LOCALES) {
    assert.equal(locale.dir, locale.code === 'ar' ? 'rtl' : 'ltr');
  }
});

test('flatten', () => {
  assert.deepEqual(flatten({ a: { b: 'x', c: { d: 'y' } }, e: 'z' }), {
    'a.b': 'x',
    'a.c.d': 'y',
    e: 'z',
  });
});
