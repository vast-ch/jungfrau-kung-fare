import EmberRouter from '@embroider/router';

import config from './config/environment.ts';

export default class Router extends EmberRouter {
  location = config.locationType;
  rootURL = config.rootURL;
}

// The calculator (index): the party builder and the scoreboard. Its state
// lives in the URL's query string (app/services/party.ts), so a result can
// be shared. /help: why it's built, the data sources, the links.
Router.map(function () {
  this.route('help');
});
