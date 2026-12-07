import { pageTitle } from 'ember-page-title';
import { t } from 'ember-intl';

import Backdrop from '../components/backdrop.gts';
import LanguagePicker from '../components/language-picker.gts';
import { LinkTo } from '@ember/routing';

<template>
  {{pageTitle "Jungfrau Kung Fare"}}

  <div class="relative min-h-screen font-sans text-white">
    <Backdrop />

    <header class="mx-auto max-w-7xl px-4 pt-6 pb-8 sm:pt-10">
      <div class="flex items-start justify-between gap-4">
        <p
          class="rounded-full border border-gold/60 bg-night-950/70 px-3 py-1 font-led text-lg text-gold"
        >
          {{t "app.season"}}
        </p>
        <div class="flex items-center gap-2">
          <LinkTo
            @route="help"
            class="flex h-8 min-w-8 items-center justify-center gap-1 rounded-full border border-cyan/50 bg-night-950/70 px-2.5 text-sm font-semibold whitespace-nowrap text-cyan hover:border-cyan hover:bg-cyan/15"
            aria-label={{t "help.link"}}
            data-test-help-link
          >?<span class="hidden sm:inline">{{t "help.link"}}</span></LinkTo>
          <LanguagePicker />
        </div>
      </div>
      <div class="mt-6 text-center">
        <h1 dir="ltr">
          <span
            class="block font-heading text-xl font-black tracking-[0.6em] text-cyan uppercase [text-shadow:0_0_0.6rem_rgb(34_243_255/0.7)] sm:text-3xl"
          >Jungfrau</span>
          <span
            class="chrome mt-1 block font-display text-6xl leading-none tracking-wide sm:text-8xl"
          >Kung Fare</span>
        </h1>
        <div
          class="mx-auto mt-4 max-w-2xl rounded-2xl bg-night-950/75 px-4 py-3 backdrop-blur-sm"
        >
          <p
            class="font-heading text-sm font-bold tracking-[0.25em] text-pink uppercase text-glow sm:text-base"
          >
            {{t "app.tagline"}}
          </p>
          <p class="mt-2 text-sm text-white/85 sm:text-base">
            {{t "app.intro"}}
          </p>
        </div>
      </div>
    </header>

    {{outlet}}

    <footer
      class="mx-auto max-w-7xl px-4 pb-36 text-center text-xs text-white/60 lg:pb-10"
    >
      <p>{{t "app.footer"}}</p>
      <p class="mt-1">
        <a
          class="text-cyan underline decoration-dotted underline-offset-2 hover:text-cyan-soft"
          href="https://adventuring-misa.pudr.com/2026-12-05-jungfrau-ski-pass-locals-2026-27"
          target="_blank"
          rel="noopener noreferrer"
        >{{t "app.sources"}} ↗</a>
        ·
        <a
          class="text-cyan underline decoration-dotted underline-offset-2 hover:text-cyan-soft"
          href="https://github.com/vast-ch/jungfrau-kung-fare"
          target="_blank"
          rel="noopener noreferrer"
        >GitHub ↗</a>
      </p>
    </footer>
  </div>
</template>
