import Component from '@glimmer/component';
import { concat } from '@ember/helper';
import { service } from '@ember/service';
import { t } from 'ember-intl';

import Money from './money.gts';
import { ACTIVITY_ICON, AGE_ICON } from './labels.ts';

import type PartyService from '../services/party.ts';
import type { LineItem, Option, PersonResult } from '../pricing/types.ts';
import type IntlService from 'ember-intl/services/intl';

const minus = (a: number, b: number) => a - b;
const notConfirmed = (o: { confidence: string }) =>
  o.confidence !== 'confirmed';
const isEstimate = (o: { confidence: string }) => o.confidence === 'estimate';
const ageIcon = (age: keyof typeof AGE_ICON) => AGE_ICON[age];
const activityIcon = (a: keyof typeof ACTIVITY_ICON) => ACTIVITY_ICON[a];

/** One person on the scoreboard: what to buy, why, what else would do. */
export default class PersonResultCard extends Component<{
  Args: { result: PersonResult; index: number };
}> {
  @service declare party: PartyService;
  @service declare intl: IntlService;

  get name() {
    const person =
      this.party.people.find((p) => p.id === this.args.result.person.id) ??
      this.args.result.person;

    return this.party.labelOf(person, (age, n) =>
      this.intl.t(`age.${age}.name`, { n }),
    );
  }

  get others() {
    const { options, chosen } = this.args.result;

    return options.filter((o) => o !== chosen).slice(0, 4);
  }

  productOf = (item: { productId?: string }) =>
    this.party.season.products.find((p) => p.id === item.productId);

  label = (item: LineItem) => {
    const product = this.productOf(item);

    if (item.key === 'pass' && product) {
      return product.kind === 'days'
        ? `${product.name} · ${this.intl.t('trip.nDays', { count: item.days ?? 0 })}`
        : product.name;
    }

    return this.intl.t(`item.${item.key}`);
  };

  optionLabel = (option: Option) =>
    option.items.map((item) => this.label(item)).join(' + ') ||
    this.intl.t('item.nothing');

  get url() {
    const pass = this.args.result.chosen?.items.find((i) => i.productId);

    return pass ? this.productOf(pass)?.url : undefined;
  }

  <template>
    <li
      class="rounded-xl border border-white/10 bg-night-950/60 p-3"
      data-test-result={{@result.person.id}}
    >
      <div class="flex items-start gap-3">
        <span class="text-2xl" aria-hidden="true">{{ageIcon
            @result.person.age
          }}</span>
        <div class="min-w-0 flex-1">
          <div class="flex items-baseline justify-between gap-2">
            <h3
              class="truncate font-heading text-sm font-bold tracking-wide"
            >{{this.name}}</h3>
            {{#if @result.chosen}}
              <Money
                @amount={{@result.chosen.total}}
                @approx={{isEstimate @result.chosen}}
                class="font-led text-2xl text-laser text-glow"
                data-test-person-total
              />
            {{/if}}
          </div>
          <p class="text-sm" aria-label={{t "person.wants"}}>
            {{#each @result.person.activities as |activity|}}
              <span
                title={{t (concat "activity." activity ".label")}}
              >{{activityIcon activity}}</span>
            {{else}}
              <span class="text-xs text-white/60">{{t
                  "result.taggingAlong"
                }}</span>
            {{/each}}
          </p>
        </div>
      </div>

      {{#if @result.chosen}}
        <ul class="mt-2 space-y-1.5 border-s-2 border-pink/50 ps-3 text-sm">
          {{#each @result.chosen.items as |item|}}
            <li data-test-item={{item.key}}>
              <div class="flex items-baseline justify-between gap-2">
                <span class="text-white/90">{{this.label item}}</span>
                <Money
                  @amount={{item.price}}
                  @approx={{isEstimate item}}
                  class="text-white/80"
                />
              </div>
              {{#if item.why.length}}
                <div class="mt-0.5 flex flex-wrap gap-1">
                  {{#each item.why as |why|}}
                    <span
                      class="rounded bg-cyan/10 px-1.5 py-0.5 text-[0.7rem] text-cyan-soft"
                    >{{t (concat "why." why)}}</span>
                  {{/each}}
                </div>
              {{/if}}
            </li>
          {{/each}}
        </ul>

        {{#if (notConfirmed @result.chosen)}}
          <p
            class="mt-2 rounded-md border border-gold/40 bg-gold/10 px-2 py-1 text-xs text-gold"
            data-test-confidence
          >
            {{t (concat "confidence." @result.chosen.confidence)}}
          </p>
        {{/if}}

        {{#if this.others.length}}
          <details class="group/others mt-2 text-xs">
            <summary
              class="cursor-pointer list-none text-white/60 hover:text-white [&::-webkit-details-marker]:hidden"
            >
              <span
                class="inline-block transition group-open/others:rotate-90 rtl:-scale-x-100"
                aria-hidden="true"
              >▸</span>
              {{t "result.others" count=this.others.length}}
            </summary>
            <ul class="mt-1.5 space-y-1">
              {{#each this.others as |other|}}
                <li
                  class="flex items-baseline justify-between gap-2 rounded bg-white/5 px-2 py-1"
                  data-test-other={{other.id}}
                >
                  <span class="text-white/80">{{this.optionLabel other}}</span>
                  <span class="whitespace-nowrap text-blood">
                    +<Money
                      @amount={{minus other.total @result.chosen.total}}
                      @approx={{isEstimate other}}
                    />
                  </span>
                </li>
              {{/each}}
            </ul>
          </details>
        {{/if}}

        {{#if @result.chosen.terms.length}}
          <details class="group/terms mt-1 text-xs">
            <summary
              class="cursor-pointer list-none text-white/60 hover:text-white [&::-webkit-details-marker]:hidden"
            >
              <span
                class="inline-block transition group-open/terms:rotate-90 rtl:-scale-x-100"
                aria-hidden="true"
              >▸</span>
              {{t "result.terms"}}
            </summary>
            <ul class="mt-1.5 list-disc space-y-1 ps-5 text-white/75">
              {{#each @result.chosen.terms as |term|}}
                <li>{{t (concat "terms." term)}}</li>
              {{/each}}
            </ul>
          </details>
        {{/if}}
        {{#if this.url}}
          <a
            href={{this.url}}
            target="_blank"
            rel="noopener noreferrer"
            class="mt-1.5 block w-fit text-xs text-cyan underline decoration-dotted underline-offset-2 hover:text-cyan-soft"
          >
            {{t "result.officialPage"}}
            ↗
          </a>
        {{/if}}
      {{else}}
        <div
          class="mt-2 rounded-md border border-blood/50 bg-blood/10 p-2 text-sm text-blood"
          data-test-impossible
        >
          <p class="font-semibold">{{t "result.impossible"}}</p>
          {{#if @result.blocked.length}}
            <p class="mt-1 text-xs">
              {{t "result.blocked"}}
              {{#each @result.blocked as |activity|}}
                {{activityIcon activity}}
                {{t (concat "activity." activity ".label")}}
              {{/each}}
            </p>
          {{else}}
            <p class="mt-1 text-xs">{{t "result.noCombo"}}</p>
          {{/if}}
        </div>
      {{/if}}
    </li>
  </template>
}
