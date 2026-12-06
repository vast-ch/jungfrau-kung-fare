import Component from '@glimmer/component';
import { concat, fn } from '@ember/helper';
import { on } from '@ember/modifier';
import { service } from '@ember/service';
import { t } from 'ember-intl';

import Panel from './panel.gts';
import PersonEditor from './person-editor.gts';
import { AGE_ICON } from './labels.ts';
import { AGE_BANDS } from '../pricing/types.ts';

import type PartyService from '../services/party.ts';

const icon = (key: keyof typeof AGE_ICON) => AGE_ICON[key];

/** Level 1: who is coming. A preset or a few clicks on "+ Adult". */
export default class PartyBuilder extends Component {
  @service declare party: PartyService;

  ages = AGE_BANDS;
  presets = ['solo', 'couple', 'family'] as const;

  <template>
    <Panel @level="1UP" @title={{t "party.title"}}>
      <:aside>
        <div class="flex flex-wrap gap-1.5 text-xs">
          {{#each this.presets as |preset|}}
            <button
              type="button"
              class="cursor-pointer rounded-md border border-white/15 px-2 py-1 text-white/70 uppercase transition hover:border-gold hover:text-gold"
              data-test-preset={{preset}}
              {{on "click" (fn this.party.preset preset)}}
            >{{t (concat "party.preset." preset)}}</button>
          {{/each}}
        </div>
      </:aside>
      <:default>
        <ul class="grid gap-3 xl:grid-cols-2" data-test-people>
          {{#each this.party.people key="id" as |person index|}}
            <PersonEditor @person={{person}} @index={{index}} />
          {{else}}
            <li
              class="rounded-xl border border-dashed border-white/20 p-6 text-center text-white/60 xl:col-span-2"
            >
              {{t "party.empty"}}
            </li>
          {{/each}}
        </ul>

        <div class="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
          {{#each this.ages as |age|}}
            <button
              type="button"
              class="group/add flex min-h-14 cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-pink/50 bg-pink/5 px-2 py-2 text-center transition hover:border-pink hover:bg-pink/15 hover:glow-pink focus-visible:outline-2 focus-visible:outline-cyan active:scale-95"
              data-test-add={{age}}
              {{on "click" (fn this.party.add age undefined)}}
            >
              <span class="text-sm font-bold text-pink-soft">
                <span aria-hidden="true">+ {{icon age}}</span>
                {{t (concat "age." age ".add")}}
              </span>
              <span class="text-xs text-white/60">{{t
                  (concat "age." age ".band")
                }}</span>
            </button>
          {{/each}}
        </div>
      </:default>
    </Panel>
  </template>
}
