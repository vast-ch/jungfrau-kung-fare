import Component from '@glimmer/component';
import { tracked } from '@glimmer/tracking';
import { on } from '@ember/modifier';
import { service } from '@ember/service';
import { t } from 'ember-intl';

import Money, { chf } from './money.gts';
import PersonResultCard from './person-result.gts';
import { ACTIVITY_ICON } from './labels.ts';

import type PartyService from '../services/party.ts';
import type { Hint } from '../pricing/types.ts';
import type IntlService from 'ember-intl/services/intl';

/** The bill: everyone's best deal, the total, and the kung-fu moves. */
export default class Scoreboard extends Component {
  @service declare party: PartyService;
  @service declare intl: IntlService;

  @tracked copied = false;

  get result() {
    return this.party.result;
  }

  get approx() {
    return this.result.people.some((r) => r.chosen?.confidence === 'estimate');
  }

  get impossible() {
    return this.result.people.some((r) => !r.chosen);
  }

  nameOf = (id: string) => {
    const person = this.party.people.find((p) => p.id === id);

    if (!person) return '';

    return this.party.labelOf(person, (age, n) =>
      this.intl.t(`age.${age}.name`, { n }),
    );
  };

  hintText = (hint: Hint) => {
    const { activity, person, saving, date, count } = hint.params;

    return this.intl.t(`hint.${hint.key}`, {
      saving: chf(this.intl, Number(saving)),
      name: person ? this.nameOf(String(person)) : '',
      activity: activity
        ? `${ACTIVITY_ICON[activity as keyof typeof ACTIVITY_ICON]} ${this.intl.t(`activity.${activity}.label`)}`
        : '',
      date: date ? new Date(`${date}T12:00:00`) : '',
      count: count ?? 0,
    });
  };

  share = async () => {
    const url = this.party.shareUrl;

    try {
      if (navigator.share) {
        await navigator.share({ title: 'Jungfrau Kung Fare', url });
        return;
      }
      await navigator.clipboard.writeText(url);
      this.copied = true;
      setTimeout(() => (this.copied = false), 2000);
    } catch {
      // Cancelled or not allowed: the URL is in the address bar anyway
    }
  };

  <template>
    <section
      id="scoreboard"
      class="relative overflow-hidden rounded-2xl border-2 border-cyan/60 bg-night-950/90 shadow-[0_0_2.5rem_rgb(34_243_255/0.2)] backdrop-blur"
      aria-live="polite"
      data-test-scoreboard
    >
      <div
        class="border-b border-cyan/30 bg-gradient-to-r from-pink/20 via-night-900 to-cyan/20 p-4 text-center"
      >
        <h2
          class="font-heading text-xs font-bold tracking-[0.3em] text-cyan uppercase"
        >{{t "result.title"}}</h2>
        <p
          class="mt-1 animate-flicker font-led text-6xl leading-none text-laser text-glow"
          data-test-total
        >
          <Money @amount={{this.result.total}} @approx={{this.approx}} />
        </p>
        <p class="mt-1 text-xs text-white/60">
          {{t
            "result.summary"
            people=this.party.people.length
            days=this.party.trip.days
          }}
        </p>
        {{#if this.impossible}}
          <p class="mt-2 text-xs text-blood">{{t "result.someImpossible"}}</p>
        {{/if}}
      </div>

      <div class="space-y-4 p-4">
        {{#if this.result.hints.length}}
          <div data-test-hints>
            <h3
              class="mb-2 font-heading text-sm font-bold tracking-wider text-pink uppercase text-glow"
            >
              🥋
              {{t "hint.title"}}
            </h3>
            <ul class="space-y-1.5">
              {{#each this.result.hints as |hint|}}
                <li
                  class="flex items-start gap-2 rounded-lg border border-pink/30 bg-pink/5 px-3 py-2 text-sm"
                  data-test-hint={{hint.key}}
                >
                  <span aria-hidden="true">💸</span>
                  <span>{{this.hintText hint}}</span>
                </li>
              {{/each}}
            </ul>
          </div>
        {{/if}}

        <ul class="space-y-2">
          {{#each this.result.people key="person.id" as |result index|}}
            <PersonResultCard @result={{result}} @index={{index}} />
          {{/each}}
        </ul>

        <div class="flex flex-wrap gap-2">
          <button
            type="button"
            class="flex-1 cursor-pointer rounded-lg border-2 border-pink bg-pink/20 px-4 py-2.5 font-heading text-sm font-bold tracking-wider text-white uppercase transition hover:bg-pink/40 hover:glow-pink active:scale-95"
            data-test-share
            {{on "click" this.share}}
          >
            {{if this.copied (t "result.copied") (t "result.share")}}
          </button>
          <button
            type="button"
            class="cursor-pointer rounded-lg border border-white/20 px-4 py-2.5 text-sm text-white/70 transition hover:border-white/50 hover:text-white"
            data-test-reset
            {{on "click" this.party.reset}}
          >
            {{t "result.reset"}}
          </button>
        </div>

        <p class="text-[0.7rem] leading-snug text-white/60">
          {{t "result.disclaimer"}}
        </p>
      </div>
    </section>
  </template>
}
