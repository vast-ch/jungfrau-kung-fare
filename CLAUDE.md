# CLAUDE.md

Jungfrau Kung Fare: a calculator that untangles the Jungfrau Region pass
prices. A visitor who knows nothing about the passes says who's coming and
what each wants to do; the app says what to buy, why, what it costs per
person and in total, and what they'd save by changing one thing. Winter
2026/27 now, summer and later seasons next. See README.md for the stack and
the layout.

## Goals

- **Fewest clicks.** Every input is a one-click chip or button; no forms to
  fill, no submit. Sensible defaults (a new person copies the previous one's
  plans and card; the advance sale is on until its date). The result updates
  on every click, so trying things is the fun part.
- **No jargon without an answer.** Every price on the bill comes with its
  reason (`why.*`), its small print (`terms.*`) and a link to the official
  page. Unsure numbers are marked, never hidden.
- **Works on a phone.** One column with a sticky total at the bottom;
  two columns with a sticky scoreboard on desktop.
- **80s look** ("Kung Fury" style, but our own): neon on a night sky, chrome
  title, a striped sun, a laser grid, scanlines. Fun, never insulting, and
  always readable: glow only on headings, never on small text or badges.

## The pricing engine

- `app/pricing` is plain TypeScript: no Ember. Keep it that way, so the
  Node tests run it directly.
- A season (`app/pricing/seasons/*.ts`) is data: products with coverage,
  price tables per age band and day tier, reduced prices per card, small
  print keys and a `confidence`. Rules belong in the engine only when the
  data can't express them (the Saturday kids deal).
- Every number needs a source in a comment or the product's `url`, and an
  honest `confidence`: `confirmed` (published), `unconfirmed` (flyer,
  counter, chatbot), `estimate` (not yet published for this season).
  Never invent a price; if it's unknown, say so in the data.
- `optionsFor` lists every way for one person, cheapest first; `price` picks
  the cheapest per person and applies party-wide deals; `hints` re-prices
  the party with one change at a time. A new rule needs a test in
  `tests/pricing/engine.test.ts`, and a hint needs its words in every
  translation.
- The source research: the Adventuring Míša post "Jungfrau Region winter
  passes 2026/27 compared" (`~/pudr.com/adventuring-misa`, post
  `2026-12-05-jungfrau-ski-pass-locals-2026-27`).

## Languages

- `translations/en.json` is the reference. Every other file has exactly its
  keys, valid ICU, and the same placeholders: `pnpm test:pricing` checks it.
  Add a word to all eleven files at once.
- Plurals follow each language's rules (Arabic: one/two/few/many/other;
  Czech and Polish: one/few/many/other; Japanese, Korean, Chinese: other
  only).
- Arabic is right to left: use logical Tailwind classes (`ms-`, `ps-`,
  `start-`, `text-start`, `border-s`), never `ml-`/`left-`, and
  `rtl:` for arrows.
- Official product names (Skipass Jungfrau, AlpsPass, ...) stay untranslated.
- Product names and prices are formatted by ember-intl (`Money` component),
  never by hand.

## Code

- The PWA (vite-plugin-pwa) is set up in `vite.config.mjs`, registered
  from `index.html` via `app/pwa.ts` (never from `app.ts`: the tests run
  without a service worker). Keep `skipWaiting` and `clientsClaim` on:
  without them a release waits until every tab is closed. Don't test
  updates with `vite preview` (it serves the files it saw at start); use a
  static server on a fresh `dist`.

- Components are `.gts`, styled with Tailwind classes on the elements.
  `app/styles/app.css` is only the theme tokens, fonts, `@utility`s
  (chrome, glow, synth sun and grid, scanlines) and reduced motion.
- Controls are stock [Frontile](https://frontile.dev) components
  (`ToggleButton`, `Button`, `CloseButton`, `Input`, `NativeSelect`,
  `Accordion`). Never pass them `@class`/`@classes` or a `class`: their
  look is configuration. Colours (primary pink, secondary cyan, success
  laser green, warning gold, danger red) and surfaces live in
  `frontile.config.mjs`; per-component styles in `app/theme.ts` with
  `registerCustomStyles`. Write Tailwind classes there in full, as
  literal strings: Tailwind can't see classes built at runtime.
- Toggles stay see-through: a pressed one is a tint of its colour with a
  glow, never a solid fill.
- Service actions that templates pass with `fn` are arrow functions.
- `data-test-*` attributes are the hooks for the tests; keep them.
- The party service writes the URL with `syncUrl()`, not `save()`: the
  WarpDrive lint rule takes `save()` for a record save.
- Commit each step (conventional commits), update CHANGELOG.md for anything
  a user would notice.
- Never use an em dash or en dash: write a plain minus `-` instead.

## Checks

- `pnpm lint` and `pnpm test` before every commit.
- Look at the change in the browser, desktop and phone width:
  `pnpm screenshot "http://localhost:4200/?who=A-S.A-HJ-h.C-L.I-S&trip=3.a" out.png 390 844`
  (uses the installed Chrome). Screenshots for the user go to `~/Downloads`.
- After a visible change, `pnpm screenshot` (no arguments) remakes the
  README picture `docs/screenshots.jpg`; commit it with the change.
