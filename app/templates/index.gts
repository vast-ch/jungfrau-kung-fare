import MobileBar from '../components/mobile-bar.gts';
import PartyBuilder from '../components/party-builder.gts';
import Scoreboard from '../components/scoreboard.gts';
import TripPanel from '../components/trip-panel.gts';

<template>
  <main
    class="mx-auto grid max-w-7xl gap-6 px-4 pb-32 lg:grid-cols-[minmax(0,1fr)_minmax(22rem,28rem)] lg:pb-16"
  >
    <div class="space-y-6">
      <PartyBuilder />
      <TripPanel />
    </div>
    <aside
      class="lg:sticky lg:top-4 lg:max-h-[calc(100vh-2rem)] lg:self-start lg:overflow-y-auto lg:rounded-2xl"
    >
      <Scoreboard />
    </aside>
  </main>

  <MobileBar />
</template>
