import Component from '@glimmer/component';
import { concat, fn, hash } from '@ember/helper';
import { service } from '@ember/service';
import { t } from 'ember-intl';

import { Accordion, CloseButton, Input, ToggleButton } from 'frontile';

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

  rename = (name: string) => {
    this.party.update(this.args.person.id, { name });
  };

  get cardTitle() {
    const { card } = this.args.person;

    return `${this.intl.t('person.card')}: ${CARD_ICON[card]} ${this.intl.t(`card.${card}`)}`;
  }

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
        <div class="min-w-0 flex-1">
          <Input
            @value={{@person.name}}
            @onInput={{this.rename}}
            aria-label={{t "person.name"}}
            placeholder={{this.placeholder}}
            maxlength="24"
            autocomplete="off"
          />
        </div>
        <CloseButton
          @title={{t "person.remove"}}
          @onPress={{fn this.party.remove @person.id}}
          data-test-remove
        />
      </div>

      <div class="space-y-3">
        <div
          role="group"
          aria-label={{t "person.age"}}
          class="flex flex-wrap gap-1.5"
        >
          {{#each this.ages as |age|}}
            <ToggleButton
              @isSelected={{eq @person.age age}}
              @color="secondary"
              @onChange={{fn this.party.update @person.id (hash age=age)}}
              data-test-age={{age}}
            >
              {{t (concat "age." age ".band")}}
            </ToggleButton>
          {{/each}}
        </div>

        <div
          role="group"
          aria-label={{t "person.wants"}}
          class="flex flex-wrap gap-1.5"
        >
          {{#each this.activities as |activity|}}
            <ToggleButton
              @isSelected={{includes @person.activities activity}}
              @color="primary"
              @onChange={{fn this.party.toggleActivity @person.id activity}}
              data-test-activity={{activity}}
            >
              <span aria-hidden="true">{{icon ACTIVITY_ICON activity}}</span>
              {{t (concat "activity." activity ".label")}}
            </ToggleButton>
          {{/each}}
        </div>

        {{#if (eq @person.age "infant")}}
          <p class="text-xs text-laser/90">{{t "person.infantFree"}}</p>
        {{else}}
          <Accordion @variant="ghost" @size="sm" as |a|>
            <a.Item @title={{this.cardTitle}} data-test-card-toggle>
              <div
                class="mt-2 flex flex-wrap gap-1.5"
                role="group"
                aria-label={{t "person.card"}}
              >
                {{#each this.cards as |card|}}
                  <ToggleButton
                    @isSelected={{eq @person.card card}}
                    @color="warning"
                    @onChange={{fn this.party.setCard @person.id card}}
                    data-test-card={{card}}
                  >
                    <span aria-hidden="true">{{icon CARD_ICON card}}</span>
                    {{t (concat "card." card)}}
                  </ToggleButton>
                {{/each}}
              </div>
            </a.Item>
          </Accordion>
        {{/if}}
      </div>
    </li>
  </template>
}
