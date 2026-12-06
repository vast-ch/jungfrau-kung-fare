import Component from '@glimmer/component';
import { concat, fn, hash } from '@ember/helper';
import { service } from '@ember/service';
import { t } from 'ember-intl';

import Chip from './chip.gts';
import Panel from './panel.gts';
import { CARD_ICON } from './labels.ts';
import { CARDS } from '../pricing/types.ts';

import type PartyService from '../services/party.ts';
import type { Card } from '../pricing/types.ts';

const eq = <T,>(a: T, b: T) => a === b;
const not = (a: unknown) => !a;
const icon = (card: Card) => CARD_ICON[card];

/** Level 2: how long, when, and the things that change the price for all. */
export default class TripPanel extends Component {
  @service declare party: PartyService;

  dayChoices = [1, 2, 3, 4, 5, 6, 7, 10, 14];
  cards = CARDS;

  get allCard(): Card | null {
    const cards = new Set(this.party.people.map((p) => p.card));

    return cards.size === 1 ? [...cards][0]! : null;
  }

  get advanceDate() {
    return new Date(`${this.party.season.advanceSaleUntil}T12:00:00`);
  }

  get isMany() {
    return (
      this.party.trip.days > 0 &&
      !this.dayChoices.includes(this.party.trip.days)
    );
  }

  <template>
    <Panel @level="2UP" @title={{t "trip.title"}}>
      <div class="space-y-5">
        <div>
          <h3 class="mb-2 text-sm font-semibold text-white/80">{{t
              "trip.days"
            }}</h3>
          <div
            class="flex flex-wrap gap-1.5"
            role="group"
            aria-label={{t "trip.days"}}
          >
            {{#each this.dayChoices as |days|}}
              <Chip
                @pressed={{eq this.party.trip.days days}}
                @tone="cyan"
                @onClick={{fn this.party.setTrip (hash days=days)}}
                class="min-w-12 justify-center font-led text-xl"
                data-test-days={{days}}
              >{{days}}</Chip>
            {{/each}}
            <Chip
              @pressed={{eq this.party.trip.days 0}}
              @tone="cyan"
              @onClick={{fn this.party.setTrip (hash days=0)}}
              data-test-days="0"
            >{{t "trip.season"}}</Chip>
            {{#if this.isMany}}
              <Chip
                @pressed={{true}}
                @tone="cyan"
                @onClick={{fn
                  this.party.setTrip
                  (hash days=this.party.trip.days)
                }}
              >
                {{t "trip.nDays" count=this.party.trip.days}}
              </Chip>
            {{/if}}
          </div>
        </div>

        <div class="grid gap-4 sm:grid-cols-2">
          <div>
            <h3 class="mb-2 text-sm font-semibold text-white/80">{{t
                "trip.when"
              }}</h3>
            <div
              class="flex flex-wrap gap-1.5"
              role="group"
              aria-label={{t "trip.when"}}
            >
              <Chip
                @pressed={{not this.party.trip.highSeason}}
                @tone="laser"
                @onClick={{fn this.party.setTrip (hash highSeason=false)}}
                data-test-season="low"
              >❄️ {{t "trip.lowSeason"}}</Chip>
              <Chip
                @pressed={{this.party.trip.highSeason}}
                @tone="laser"
                @onClick={{fn this.party.setTrip (hash highSeason=true)}}
                data-test-season="high"
              >🔥 {{t "trip.highSeason"}}</Chip>
            </div>
            <p class="mt-1.5 text-xs text-white/60">{{t
                "trip.highSeasonDates"
                dates=this.party.season.highSeason
              }}</p>
            {{#if (eq this.party.trip.days 1)}}
              <div class="mt-2">
                <Chip
                  @pressed={{this.party.trip.saturday}}
                  @tone="laser"
                  @onClick={{fn
                    this.party.setTrip
                    (hash saturday=(not this.party.trip.saturday))
                  }}
                  data-test-saturday
                >📅 {{t "trip.saturday"}}</Chip>
              </div>
            {{/if}}
          </div>

          <div>
            <h3 class="mb-2 text-sm font-semibold text-white/80">{{t
                "trip.extras"
              }}</h3>
            <div class="flex flex-wrap gap-1.5">
              <Chip
                @pressed={{this.party.trip.residents}}
                @tone="gold"
                @onClick={{fn
                  this.party.setTrip
                  (hash residents=(not this.party.trip.residents))
                }}
                data-test-residents
              >🏡 {{t "trip.residents"}}</Chip>
              <Chip
                @pressed={{this.party.trip.advanceSale}}
                @tone="gold"
                @onClick={{fn
                  this.party.setTrip
                  (hash advanceSale=(not this.party.trip.advanceSale))
                }}
                data-test-advance
              >⏰ {{t "trip.advanceSale" date=this.advanceDate}}</Chip>
            </div>
          </div>
        </div>

        {{#if this.party.people.length}}
          <div>
            <h3 class="mb-2 text-sm font-semibold text-white/80">{{t
                "trip.cardForAll"
              }}</h3>
            <div
              class="flex flex-wrap gap-1.5"
              role="group"
              aria-label={{t "trip.cardForAll"}}
            >
              {{#each this.cards as |card|}}
                <Chip
                  @pressed={{eq this.allCard card}}
                  @tone="gold"
                  @onClick={{fn this.party.setCardForAll card}}
                  data-test-card-all={{card}}
                ><span aria-hidden="true">{{icon card}}</span>
                  {{t (concat "card." card)}}</Chip>
              {{/each}}
            </div>
          </div>
        {{/if}}
      </div>
    </Panel>
  </template>
}
