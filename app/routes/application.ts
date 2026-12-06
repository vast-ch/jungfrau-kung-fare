import Route from '@ember/routing/route';
import { service } from '@ember/service';

import type LocaleService from '../services/locale.ts';

export default class ApplicationRoute extends Route {
  @service declare locale: LocaleService;

  beforeModel() {
    this.locale.setup();
  }
}
