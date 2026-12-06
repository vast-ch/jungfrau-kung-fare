import Component from '@glimmer/component';
import { service } from '@ember/service';

import type IntlService from 'ember-intl/services/intl';

/** CHF 1,234: whole francs, with the cents only when there are any. */
export function chf(intl: IntlService, amount: number) {
  return intl.formatNumber(amount, {
    style: 'currency',
    currency: 'CHF',
    minimumFractionDigits: Number.isInteger(amount) ? 0 : 2,
    maximumFractionDigits: 2,
  });
}

export default class Money extends Component<{
  Args: { amount: number; approx?: boolean };
  Element: HTMLSpanElement;
}> {
  @service declare intl: IntlService;

  get text() {
    return chf(this.intl, this.args.amount);
  }

  <template>
    <span class="tabular-nums whitespace-nowrap" dir="ltr" ...attributes>
      {{if @approx "≈ "}}{{this.text}}
    </span>
  </template>
}
