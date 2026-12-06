import Component from '@glimmer/component';
import { concat, fn } from '@ember/helper';
import { service } from '@ember/service';
import { t } from 'ember-intl';
import { Button } from 'frontile';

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
            <Button
              @variant="outline"
              @color="warning"
              @size="xs"
              @onPress={{fn this.party.preset preset}}
              data-test-preset={{preset}}
            >{{t (concat "party.preset." preset)}}</Button>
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
            <Button
              @variant="soft"
              @color="primary"
              @onPress={{fn this.party.add age undefined}}
              data-test-add={{age}}
            >
              <span class="flex flex-col items-center">
                <span>
                  <span aria-hidden="true">+ {{icon age}}</span>
                  {{t (concat "age." age ".add")}}
                </span>
                <span class="text-xs font-normal opacity-75">{{t
                    (concat "age." age ".band")
                  }}</span>
              </span>
            </Button>
          {{/each}}
        </div>
      </:default>
    </Panel>
  </template>
}
