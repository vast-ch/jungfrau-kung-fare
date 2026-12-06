import Service, { service } from '@ember/service';
import { tracked } from '@glimmer/tracking';

import {
  LOCALES,
  TRANSLATIONS,
  localeOf,
  pickLocale,
} from '../i18n/locales.ts';

import type IntlService from 'ember-intl/services/intl';

const KEY = 'kung-fare:locale';

/**
 * The language: `?lang=` in the URL, else the one picked last time, else the
 * browser's. Sets ember-intl, and <html lang dir> for Arabic's right-to-left.
 */
export default class LocaleService extends Service {
  @service declare intl: IntlService;

  @tracked code = 'en';

  locales = LOCALES;

  setup() {
    for (const [code, messages] of Object.entries(TRANSLATIONS)) {
      this.intl.addTranslations(code, messages);
    }

    const fromUrl = new URLSearchParams(window.location.search).get('lang');
    let stored: string | null = null;

    try {
      stored = window.localStorage.getItem(KEY);
    } catch {
      // Private mode: the browser's language it is
    }

    this.use(
      pickLocale(
        [fromUrl, stored, ...navigator.languages].filter(
          (tag): tag is string => Boolean(tag),
        ),
      ),
      false,
    );
  }

  get dir() {
    return localeOf(this.code).dir;
  }

  use(code: string, remember = true) {
    this.code = localeOf(code).code;
    // English under every language: a missing word shows in English
    this.intl.setLocale([this.code, 'en']);
    document.documentElement.lang = this.code;
    document.documentElement.dir = this.dir;

    if (!remember) return;
    try {
      window.localStorage.setItem(KEY, this.code);
    } catch {
      // Not remembered, still used
    }

    const url = new URL(window.location.href);

    url.searchParams.set('lang', this.code);
    window.history.replaceState(window.history.state, '', url);
  }
}

declare module '@ember/service' {
  interface Registry {
    locale: LocaleService;
  }
}
