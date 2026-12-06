import type { TOC } from '@ember/component/template-only';

// A toggle as a button: one click on, one click off. The tone tells apart
// rows of chips (who, what, which card).
const TONES = {
  pink: 'aria-pressed:border-pink aria-pressed:bg-pink/20 aria-pressed:text-pink-soft aria-pressed:glow-pink',
  cyan: 'aria-pressed:border-cyan aria-pressed:bg-cyan/15 aria-pressed:text-cyan-soft aria-pressed:glow-cyan',
  laser:
    'aria-pressed:border-laser aria-pressed:bg-laser/15 aria-pressed:text-laser aria-pressed:shadow-[0_0_0.5rem_rgb(57_255_20/0.5)]',
  gold: 'aria-pressed:border-gold aria-pressed:bg-gold/15 aria-pressed:text-gold aria-pressed:shadow-[0_0_0.5rem_rgb(255_230_0/0.5)]',
} as const;

export type Tone = keyof typeof TONES;

const toneOf = (tone?: Tone) => TONES[tone ?? 'pink'];

const Chip: TOC<{
  Args: { pressed: boolean; onClick: () => void; tone?: Tone };
  Element: HTMLButtonElement;
  Blocks: { default: [] };
}> = <template>
  <button
    type="button"
    aria-pressed={{if @pressed "true" "false"}}
    class="inline-flex min-h-10 cursor-pointer items-center gap-1.5 rounded-full border border-white/15 bg-night-800/70 px-3 py-1.5 text-sm font-medium text-white/75 transition select-none hover:border-white/40 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan active:scale-95
      {{toneOf @tone}}"
    ...attributes
    {{on "click" @onClick}}
  >
    {{yield}}
  </button>
</template>;

export default Chip;
