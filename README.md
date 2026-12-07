# Jungfrau Kung Fare

**Karate-chop the Jungfrau price list.**

Live at **https://vast-ch.github.io/jungfrau-kung-fare/**

The Jungfrau Region sells a dozen passes, each with its own age bands, day
tiers, seasons, discount cards, add-ons and small print. Jungfrau Kung Fare
asks a family who's coming and what each of them wants to do, then tells them
which pass to buy, why, and what it costs, for each person and all
together. It also shows what they could save by changing one thing ("Dad
skips the Jungfraujoch: save CHF 63").

For now it covers **winter 2026/27**. Summer and later seasons are planned.

## Screenshots

![Three phones on a neon night sky showing Jungfrau Kung Fare: who's coming, the bill with its savings hints, and the trip options](docs/screenshots.jpg)

A family of four for three days: Mum skis, Dad hikes and goes up the
Jungfraujoch with his Half Fare card, Mia sledges, and Leo (under 6)
skis for free. [Try it](https://vast-ch.github.io/jungfrau-kung-fare/?who=A-S.A-HJ-h.C-L.I-S&trip=3.a&names=Mum,Dad,Mia,Leo).
`pnpm screenshot` makes the picture again.

## How it works

1. **Who's coming?** Add people with one click each (adult, teen, kid,
   little one) or pick a preset. Toggle what each person wants: ski, sledge,
   winter hike, Jungfraujoch, other ski resorts. Open a person's card to set
   their travel card (Half Fare, GA, Swiss Travel Pass, Unlimited Summer
   Pass).
2. **How long, and when?** Days on the mountain (or the whole season), low
   or high season, a Saturday, residents, advance sale.
3. **The bill** updates on every click: each person's cheapest way to do
   what they want, broken into line items with the reasons ("reduced with
   your travel card", "a longer pass is cheaper here"), the other ways with
   their extra cost, the small print, and a link to the official page.
   **Kung-fu moves** list the biggest possible savings.

The **?** at the top opens the help page (`/help`): why it's built, where
the numbers come from, and links to this repository, our
[Discord](https://discord.gg/hX7AUEACKv) and [vast.ch](https://vast.ch).

The whole party is in the URL (`?who=A-SJ-h.C-L&trip=3.a`), so a result can
be shared or bookmarked.

### What the engine knows (winter 2026/27)

| Pass                             | Covers                       | Priced by                                                 |
| -------------------------------- | ---------------------------- | --------------------------------------------------------- |
| Saisonabo für Einheimische       | ski, lifts; residents only   | season, advance sale                                      |
| AlpsPass season / annual         | ski, lifts, other resorts    | season, advance sale                                      |
| Skipass Jungfrau                 | ski, lifts                   | 1-15, 20, 30 days; high season; free kids on Saturdays    |
| Winter Hiking and Sledging Pass  | lifts                        | 1-7 days; high season                                     |
| Unlimited Jungfrau Winter Pass   | lifts, Jungfraujoch included | season; reduced with Half Fare, GA, Summer Pass           |
| Jungfrau Travel Pass             | lifts, trains, boats         | 3-8 days; reduced with cards                              |
| Jungfraujoch Top Ticket (CHF 63) | the Joch                     | add-on to the season passes and to day passes from 3 days |
| Jungfraujoch ticket              | the Joch                     | without any pass                                          |

Every product, price and rule has a **confidence**: `confirmed` (published
by the Jungfraubahnen), `unconfirmed` (only from the printed flyer or the
counter, like the residents' pass) or `estimate` (not yet published for
this winter, like the Travel Pass and the Jungfraujoch ticket). The UI marks
estimates with ≈ and explains the rest.

The research behind the numbers is the Adventuring Míša post
[Jungfrau Region winter passes 2026/27 compared](https://adventuring-misa.pudr.com/2026-12-05-jungfrau-ski-pass-locals-2026-27).

## Languages

English, Deutsch, Français, Italiano, and the languages of the guests who
stay in Interlaken most. The source for that is
[Interlaken Tourismus' hotel nights by country, 2025](https://www.interlaken.swiss/fileadmin/pdf/jahresberichte-toi/logiernaechte-statistik-hotels-imuwgs.pdf):

| Market            | Share of hotel nights 2025 | Language                                        |
| ----------------- | -------------------------- | ----------------------------------------------- |
| South Korea       | 7.1%                       | 한국어                                          |
| India             | 6.8%                       | हिन्दी (most Indian guests also plan in English) |
| China + Hong Kong | 6.0%                       | 简体中文                                        |
| Gulf states       | 5.3%                       | العربية, right to left                          |
| Japan             | 1.3%, +37% in 2026         | 日本語                                          |

Also Čeština and Polski.

The language comes from `?lang=`, else the one picked last time, else the
browser's. The non-English translations were written by Claude: have a
native speaker check them before relying on them.

## Stack

- [Ember](https://emberjs.com) 7.4, bootstrapped with ember-cli 7.4, then
  moved to the strict resolver (`ember-strict-application-resolver`): no
  classic build, no `ember-cli-build.js`
- [Vite](https://vite.dev) 8 with [Embroider](https://github.com/embroider-build/embroider)
- [Frontile](https://frontile.dev) 0.18 for the controls (toggles, buttons,
  input, select, accordion), themed in `frontile.config.mjs` (colours) and
  `app/theme.ts` (component styles)
- [vite-plugin-pwa](https://vite-pwa-org.netlify.app) 2: installable,
  offline, and self-updating (`registerType: 'autoUpdate'`); icons from
  `public/pwa-icon.svg` via `pwa-assets.config.mjs`, the update check in
  `app/pwa.ts`
- [Tailwind CSS](https://tailwindcss.com) 4, configured in `app/styles/app.css`
- [ember-intl](https://ember-intl.github.io/ember-intl/) 9, translations in
  `translations/<code>.json`
- [WarpDrive](https://warp-drive.io) 5.9, set up for future seasons loaded as
  JSON:API documents (the calculator doesn't use it yet)
- TypeScript everywhere, Glint for templates, `.gts` components
- pnpm, Node 24+

## Development

```sh
pnpm install
pnpm start                # http://localhost:4200
pnpm test                 # all tests
pnpm test:pricing         # the engine only, in Node: well under a second
pnpm test:app             # the app, QUnit in headless Chrome
pnpm lint                 # ESLint, Prettier, Stylelint, template lint, types
pnpm build                # dist/
pnpm screenshot           # docs/screenshots.jpg: three phones, a sample family
pnpm screenshot <url> <out.png> [width] [height]   # one page, installed Chrome
```

## Deploy

Every push to `main` runs `.github/workflows/pages.yml`: it tests, builds
with `BASE_PATH=/jungfrau-kung-fare/` (Vite's `base`) and publishes `dist`
to GitHub Pages. `.github/workflows/ci.yml` lints and tests pull requests.
To try the Pages build locally:

```sh
BASE_PATH=/jungfrau-kung-fare/ pnpm build
mkdir -p /tmp/pages && cp -R dist /tmp/pages/jungfrau-kung-fare
python3 -m http.server -d /tmp/pages   # http://localhost:8000/jungfrau-kung-fare/
```

It's a PWA: a service worker precaches the app, so it works offline. A
release reaches installed apps on its own: the new service worker takes
over (`skipWaiting`, `clientsClaim`) and the page reloads. Browsers look
for one on every start; `app/pwa.ts` also looks once a day and when the
app comes back to the screen after a day.

## Project layout

```
app/pricing/types.ts        the words: Person, Trip, Product, Option, Hint, ...
app/pricing/engine.ts       options per person, the party, the Saturday deal, hints
app/pricing/share.ts        the party in a URL and back
app/pricing/seasons/        one file per season: products, prices, sources
app/services/party.ts       the form's state, synced to the URL
app/services/locale.ts      the language, <html lang dir>
app/templates/              index (the calculator) and help, in application's frame
app/components/             the UI, one .gts each
translations/               en.json is the reference, the others follow it
tests/pricing/              Node tests: engine, URL, translations
tests/acceptance/           QUnit tests in the browser
```

## Adding a season

1. Copy `app/pricing/seasons/winter-2026-27.ts` and fill in the new prices,
   with the source of each and its `confidence`.
2. If the season brings new activities (summer: hiking, Harder Kulm,
   boats...), add them to `Activity` in `app/pricing/types.ts`, to the
   `Coverage` of the products and to `needsOf` in the engine, with their
   words in every `translations/*.json` and an icon in
   `app/components/labels.ts`.
3. Add the products' small print under `terms.` in every translation.
4. Point `PartyService.season` to it (or add a season picker).
5. Add tests in `tests/pricing/` for every price table and rule.

## Disclaimer

Not affiliated with the Jungfraubahnen. The prices are our best effort from
the published price lists; the price you pay at the counter is the one that
counts.

## License

MIT
