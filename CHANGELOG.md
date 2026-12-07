# Changelog

## Unreleased

## v0.5.0 - 2026-12-07

- **Two more languages:** Čeština and Polski.

## v0.4.1 - 2026-12-07

- **A shorter footer:** just the note that we're not affiliated with the
  Jungfraubahnen. The research and GitHub links are on the help page,
  which now says it too.

## v0.4.0 - 2026-12-07

- **Help page** (the **?** at the top): why we built Jungfrau Kung Fare,
  where its numbers come from (with a link to every official price page),
  and links to the code on GitHub, our Discord and vast.ch. The footer
  links to GitHub too.

## v0.3.0 - 2026-12-07

- **Install it as an app:** "Add to Home Screen" on a phone, or install it
  from the browser on a computer. It opens full screen with its own icon
  and works offline, on the mountain without signal.
- **Always the latest prices:** when a new version is published, the app
  gets it in the background and reloads itself. It looks for one when it
  opens, and once a day when it's left open.
- **Screenshots** in the README: three phones with a sample family.
  `pnpm screenshot` with no arguments makes them again.

## v0.2.0 - 2026-12-07

- **Online** at https://vast-ch.github.io/jungfrau-kung-fare/: every push
  to `main` tests, builds and publishes to GitHub Pages.
- **Fixed:** typing a person's name no longer loses the focus after the
  first letter.
- **Frontile controls:** the toggles, buttons, name field, language picker
  and the fold-out details are now [Frontile](https://frontile.dev)
  components, with the same neon look set once in the theme. Keyboard and
  screen reader behaviour comes with them. Pressed toggles are a
  see-through neon tint with a glow, never a solid block.

## v0.1.0 - 2026-12-07

The first version: the Jungfrau Region winter 2026/27 passes untangled.

- **Who's coming.** One click per person (adult 20+, teen 16-19, kid 6-15,
  little one 0-5), or a preset: solo, couple, family. A new person wants
  what the one before wanted. Each person toggles what they want (ski,
  sledge, winter hike, Jungfraujoch, other ski resorts) and their travel
  card (Half Fare, GA, Swiss Travel Pass, Unlimited Summer Pass 2026), or
  one card for everyone.
- **How long and when.** 1-14 days or the whole season, low or high season,
  a Saturday, residents with the Einheimischen-Ausweis, the advance sale
  until 15 December.
- **The bill.** Each person's cheapest way to do it all, line by line with
  the reasons, the other ways and what they cost more, the small print and
  the official page. A total for everyone, sticky at the bottom on a phone.
  Under 6 are free; when no pass does someone's wishes, it says which.
- **The engine** (`app/pricing`) knows the Skipass Jungfrau (½-30 days),
  the Winter Hiking and Sledging Pass, the Unlimited Jungfrau Winter Pass,
  the Jungfrau Travel Pass, the AlpsPass (season and annual), the residents'
  Saisonabo, the Jungfraujoch Top Ticket and a plain Jungfraujoch ticket.
  It buys a longer pass when that's cheaper (3 days of skiing unlock the
  CHF 63 Top Ticket), compares season passes with day passes, and switches
  an adult to a day ski pass on a Saturday when three kids then ski free.
  Every price says how sure it is: confirmed, unconfirmed or an estimate (≈).
- **Kung-fu moves.** What changing one thing saves: someone skips the
  Jungfraujoch, nobody goes, buying in the advance sale, low season, a
  Saturday, a Half Fare card.
- **Share.** The party lives in the URL; **Share this deal** copies it (or
  opens the phone's share sheet).
- **Nine languages:** English, Deutsch, Français, Italiano, 한국어, 简体中文,
  हिन्दी, العربية (right to left) and 日本語, picked from the browser, with
  flags in the picker.
- **1985.** Chrome title, neon, a striped sun sinking into a laser grid, TV
  scanlines; still for people who prefer less motion.
- **Tests:** 78 in Node for the engine, the URL and the translations, 11 in
  the browser for the app.
