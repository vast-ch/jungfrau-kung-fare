import Route from '@ember/routing/route';
import { service } from '@ember/service';

import type RouterService from '@ember/routing/router-service';
import type LocaleService from '../services/locale.ts';
import type PartyService from '../services/party.ts';

export default class ApplicationRoute extends Route {
  @service declare locale: LocaleService;
  @service declare party: PartyService;
  @service declare router: RouterService;

  beforeModel() {
    this.locale.setup();

    // Back from /help to the calculator: the router drops the query string,
    // so put the party back into the URL
    this.router.on('routeDidChange', (transition) => {
      if (transition.from && transition.to?.name === 'index') {
        this.party.syncUrl();
      }
    });
  }
}
