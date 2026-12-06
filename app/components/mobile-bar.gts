import Component from '@glimmer/component';
import { service } from '@ember/service';
import { t } from 'ember-intl';

import Money from './money.gts';

import type PartyService from '../services/party.ts';

/** On a phone the scoreboard is below the form: the total always in sight. */
export default class MobileBar extends Component {
  @service declare party: PartyService;

  get approx() {
    return this.party.result.people.some(
      (r) => r.chosen?.confidence === 'estimate',
    );
  }

  <template>
    <a
      href="#scoreboard"
      class="fixed inset-x-3 bottom-[max(0.75rem,env(safe-area-inset-bottom))] z-20 flex items-center justify-between gap-3 rounded-2xl border-2 border-cyan bg-night-950/95 px-4 py-2.5 shadow-[0_0_2rem_rgb(34_243_255/0.35)] backdrop-blur lg:hidden"
      data-test-mobile-bar
    >
      <span
        class="font-heading text-xs font-bold tracking-widest text-cyan uppercase"
      >{{t "result.title"}}</span>
      <Money
        @amount={{this.party.result.total}}
        @approx={{this.approx}}
        class="font-led text-3xl text-laser text-glow"
      />
      <span class="text-sm text-pink-soft">{{t "result.see"}} ↓</span>
    </a>
  </template>
}
