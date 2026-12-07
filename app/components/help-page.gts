import Component from '@glimmer/component';
import { service } from '@ember/service';
import { LinkTo } from '@ember/routing';
import { t } from 'ember-intl';

import Panel from './panel.gts';

import type PartyService from '../services/party.ts';

const RESEARCH =
  'https://adventuring-misa.pudr.com/2026-12-05-jungfrau-ski-pass-locals-2026-27';
const HOTEL_NIGHTS =
  'https://www.interlaken.swiss/fileadmin/pdf/jahresberichte-toi/logiernaechte-statistik-hotels-imuwgs.pdf';

const LINKS = [
  {
    id: 'github',
    words: 'help.links.github',
    icon: '💾',
    name: 'GitHub',
    url: 'https://github.com/vast-ch/jungfrau-kung-fare',
  },
  {
    id: 'discord',
    words: 'help.links.discord',
    icon: '💬',
    name: 'Discord',
    url: 'https://discord.gg/hX7AUEACKv',
  },
  {
    id: 'vast',
    words: 'help.links.vast',
    icon: '🏔️',
    name: 'vast.ch',
    url: 'https://vast.ch',
  },
];

const link =
  'text-cyan underline decoration-dotted underline-offset-2 hover:text-cyan-soft';

/** Why the app exists, where its numbers come from, and where to find us. */
export default class HelpPage extends Component {
  @service declare party: PartyService;

  /** Each official page once, with the products it sells. */
  get official() {
    const { products, jochTicket } = this.party.season;
    const pages = new Map<string, string[]>();

    for (const { name, url } of products) {
      if (url === RESEARCH) continue;
      pages.set(url, [...(pages.get(url) ?? []), name]);
    }
    pages.set(jochTicket.url, ['Jungfraujoch']);

    return [...pages].map(([url, names]) => ({ url, name: names.join(', ') }));
  }

  <template>
    <main class="mx-auto max-w-3xl space-y-6 px-4 pb-16" data-test-help>
      <LinkTo
        @route="index"
        class="inline-flex items-center gap-2 rounded-full border border-cyan/50 bg-night-950/80 px-4 py-1.5 text-sm font-semibold text-cyan backdrop-blur-sm hover:border-cyan hover:bg-cyan/15"
        data-test-back
      >
        <span class="rtl:hidden">←</span><span
          class="hidden rtl:inline"
        >→</span>
        {{t "help.back"}}
      </LinkTo>

      <Panel @title={{t "help.why.title"}} data-test-help-why>
        <div class="space-y-3 text-white/85">
          <p>{{t "help.why.problem"}}</p>
          <p>{{t "help.why.answer"}}</p>
          <p>{{t "help.why.free"}}</p>
        </div>
      </Panel>

      <Panel @title={{t "help.data.title"}} data-test-help-data>
        <div class="space-y-3 text-white/85">
          <p>{{t "help.data.official"}}</p>
          <ul class="list-disc space-y-1 ps-6">
            {{#each this.official as |page|}}
              <li><a
                  class={{link}}
                  href={{page.url}}
                  target="_blank"
                  rel="noopener noreferrer"
                  dir="ltr"
                >{{page.name}} ↗</a></li>
            {{/each}}
          </ul>
          <p>{{t "help.data.confidence"}}</p>
          <p>
            {{t "help.data.research"}}
            <a
              class={{link}}
              href={{RESEARCH}}
              target="_blank"
              rel="noopener noreferrer"
              data-test-research
            >{{t "app.sources"}} ↗</a>
          </p>
          <p class="font-semibold text-gold" data-test-disclaimer>
            {{t "app.footer"}}
          </p>
          <p>
            {{t "help.data.languages"}}
            <a
              class={{link}}
              href={{HOTEL_NIGHTS}}
              target="_blank"
              rel="noopener noreferrer"
            >{{t "help.data.hotelNights"}} ↗</a>
          </p>
        </div>
      </Panel>

      <Panel @title={{t "help.links.title"}} data-test-help-links>
        <ul class="grid gap-3 sm:grid-cols-3">
          {{#each LINKS as |l|}}
            <li>
              <a
                class="flex h-full flex-col gap-1 rounded-xl border border-cyan/40 bg-night-950/60 p-4 hover:border-cyan hover:bg-cyan/10"
                href={{l.url}}
                target="_blank"
                rel="noopener noreferrer"
                data-test-link={{l.id}}
              >
                <span class="font-semibold text-cyan">{{l.icon}}
                  {{l.name}}
                  ↗</span>
                <span class="text-sm text-white/75">{{t l.words}}</span>
              </a>
            </li>
          {{/each}}
        </ul>
      </Panel>
    </main>
  </template>
}
