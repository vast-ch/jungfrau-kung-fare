import Component from '@glimmer/component';
import { on } from '@ember/modifier';
import { service } from '@ember/service';
import { t } from 'ember-intl';

import type LocaleService from '../services/locale.ts';

const eq = (a: string, b: string) => a === b;

export default class LanguagePicker extends Component {
  @service declare locale: LocaleService;

  change = (event: Event) => {
    this.locale.use((event.target as HTMLSelectElement).value);
  };

  <template>
    <label class="relative inline-flex items-center">
      <span class="sr-only">{{t "app.language"}}</span>
      <span class="pointer-events-none absolute start-2.5 text-sm" aria-hidden="true">🌐</span>
      <select
        class="cursor-pointer appearance-none rounded-full border border-cyan/50 bg-night-900/90 py-1.5 ps-8 pe-4 text-sm text-cyan-soft transition hover:border-cyan focus-visible:outline-2 focus-visible:outline-cyan"
        data-test-language
        {{on "change" this.change}}
      >
        {{#each this.locale.locales as |locale|}}
          <option value={{locale.code}} selected={{eq locale.code this.locale.code}}>{{locale.name}}</option>
        {{/each}}
      </select>
    </label>
  </template>
}
