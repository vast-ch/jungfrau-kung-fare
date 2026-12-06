import EmberRouter from '@embroider/router';

import config from './config/environment.ts';

export default class Router extends EmberRouter {
  location = config.locationType;
  rootURL = config.rootURL;
}

// One page: the party builder and the scoreboard. The state lives in the
// URL's query string (app/services/party.ts), so a result can be shared.
Router.map(function () {});
