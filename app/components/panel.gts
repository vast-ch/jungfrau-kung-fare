import type { TOC } from '@ember/component/template-only';

// A box of the form or the scoreboard, with an arcade-style level badge
const Panel: TOC<{
  Args: { level?: string; title: string };
  Element: HTMLElement;
  Blocks: { default: []; aside: [] };
}> = <template>
  <section
    class="relative rounded-2xl border border-pink/40 bg-night-900/80 p-4 shadow-[0_0_2rem_rgb(255_43_214/0.15)] backdrop-blur-sm sm:p-6"
    ...attributes
  >
    <header class="mb-4 flex flex-wrap items-baseline justify-between gap-2">
      <h2 class="flex items-center gap-3">
        {{#if @level}}
          <span
            class="rounded-md bg-gold px-2 py-0.5 font-led text-xl leading-none text-night-950"
          >{{@level}}</span>
        {{/if}}
        <span
          class="font-heading text-lg font-bold tracking-wider text-cyan uppercase [text-shadow:0_0_0.4rem_rgb(34_243_255/0.5)] sm:text-xl"
        >{{@title}}</span>
      </h2>
      {{yield to="aside"}}
    </header>
    {{yield}}
  </section>
</template>;

export default Panel;
