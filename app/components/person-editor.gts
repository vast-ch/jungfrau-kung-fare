import Component from '@glimmer/component';
import { concat, fn, hash } from '@ember/helper';
import { on } from '@ember/modifier';
import { service } from '@ember/service';
import { t } from 'ember-intl';

import Chip from './chip.gts';
import { ACTIVITY_ICON, AGE_ICON, CARD_ICON } from './labels.ts';
import { ACTIVITIES, AGE_BANDS, CARDS } from '../pricing/types.ts';

import type PartyService from '../services/party.ts';
import type { Person } from '../pricing/types.ts';
import type IntlService from 'ember-intl/services/intl';

const includes = <T,>(list: readonly T[], item: T) => list.includes(item);
const eq = <T,>(a: T, b: T) => a === b;
const icon = <K extends string>(map: Record<K, string>, key: K) => map[key];

/** One person of the party: age, what they want, their travel card. */
export default class PersonEditor extends Component<{
  Args: { person: Person; index: number };
}> {
  @service declare party: PartyService;
  @service declare intl: IntlService;

  ages = AGE_BANDS;
  activities = ACTIVITIES;
  cards = CARDS;

  get placeholder() {
    return this.party.labelOf({ ...this.args.person, name: '' }, (age, n) =>
      this.intl.t(`age.${age}.name`, { n }),
    );
  }

  rename = (event: Event) => {
    this.party.update(this.args.person.id, {
      name: (event.target as HTMLInputElement).value,
    });
  };

  <template>
    <li
      class="group/person relative rounded-xl border border-cyan/30 bg-night-800/60 p-3 transition hover:border-cyan/60 sm:p-4"
      data-test-person={{@person.id}}
    >
      <div class="mb-3 flex items-center gap-3">
        <span
          class="grid size-11 shrink-0 place-items-center rounded-full border border-pink/60 bg-night-950 text-2xl glow-pink"
          aria-hidden="true"
        >{{icon AGE_ICON @person.age}}</span>
        <label class="min-w-0 flex-1">
          <span class="sr-only">{{t "person.name"}}</span>
          <input
            type="text"
            value={{@person.name}}
            placeholder={{this.placeholder}}
            maxlength="24"
            autocomplete="off"
            class="w-full border-b border-dashed border-white/25 bg-transparent py-1 font-heading text-base font-semibold tracking-wide text-white placeholder:text-white/70 focus:border-cyan focus:outline-none"
            {{on "input" this.rename}}
          />
        </label>
        <button
          type="button"
          class="grid size-9 shrink-0 cursor-pointer place-items-center rounded-full text-white/50 transition hover:bg-blood/20 hover:text-blood focus-visible:outline-2 focus-visible:outline-blood"
          title={{t "person.remove"}}
          aria-label={{t "person.remove"}}
          data-test-remove
          {{on "click" (fn this.party.remove @person.id)}}
        >✕</button>
      </div>

      <div class="space-y-3">
        <div
          role="group"
          aria-label={{t "person.age"}}
          class="flex flex-wrap gap-1.5"
        >
          {{#each this.ages as |age|}}
            <Chip
              @pressed={{eq @person.age age}}
              @tone="cyan"
              @onClick={{fn this.party.update @person.id (hash age=age)}}
              data-test-age={{age}}
            >
              {{t (concat "age." age ".band")}}
            </Chip>
          {{/each}}
        </div>

        <div
          role="group"
          aria-label={{t "person.wants"}}
          class="flex flex-wrap gap-1.5"
        >
          {{#each this.activities as |activity|}}
            <Chip
              @pressed={{includes @person.activities activity}}
              @onClick={{fn this.party.toggleActivity @person.id activity}}
              data-test-activity={{activity}}
            >
              <span aria-hidden="true">{{icon ACTIVITY_ICON activity}}</span>
              {{t (concat "activity." activity ".label")}}
            </Chip>
          {{/each}}
        </div>

        {{#if (eq @person.age "infant")}}
          <p class="text-xs text-laser/90">{{t "person.infantFree"}}</p>
        {{else}}
          <details class="group/card">
            <summary
              class="flex cursor-pointer list-none items-center gap-2 text-xs text-white/60 hover:text-white [&::-webkit-details-marker]:hidden"
            >
              <span
                class="transition group-open/card:rotate-90 rtl:-scale-x-100"
                aria-hidden="true"
              >▸</span>
              {{t "person.card"}}:
              <strong class="text-gold">{{icon CARD_ICON @person.card}}
                {{t (concat "card." @person.card)}}</strong>
            </summary>
            <div
              class="mt-2 flex flex-wrap gap-1.5"
              role="group"
              aria-label={{t "person.card"}}
            >
              {{#each this.cards as |card|}}
                <Chip
                  @pressed={{eq @person.card card}}
                  @tone="gold"
                  @onClick={{fn this.party.setCard @person.id card}}
                  data-test-card={{card}}
                >
                  <span aria-hidden="true">{{icon CARD_ICON card}}</span>
                  {{t (concat "card." card)}}
                </Chip>
              {{/each}}
            </div>
          </details>
        {{/if}}
      </div>
    </li>
  </template>
}
