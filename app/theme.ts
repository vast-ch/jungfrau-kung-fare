import { registerCustomStyles, tv, useStyles } from '@frontile/theme';

// The neon on Frontile's components, for every instance at once: a pressed
// toggle, a solid button and a segment's indicator glow in their own colour.
// The colours themselves are in frontile.config.mjs; templates pass no
// classes to Frontile components.

const components = useStyles();

const COLORS = [
  'primary',
  'secondary',
  'tertiary',
  'success',
  'warning',
  'danger',
] as const;

type Color = (typeof COLORS)[number];

// Written out in full: Tailwind only builds classes it can read in the source
const GLOW: Record<Color, string> = {
  primary:
    'shadow-[0_0_0.75rem_color-mix(in_oklab,var(--color-primary)_60%,transparent)]',
  secondary:
    'shadow-[0_0_0.75rem_color-mix(in_oklab,var(--color-secondary)_60%,transparent)]',
  tertiary:
    'shadow-[0_0_0.75rem_color-mix(in_oklab,var(--color-tertiary)_60%,transparent)]',
  success:
    'shadow-[0_0_0.75rem_color-mix(in_oklab,var(--color-success)_60%,transparent)]',
  warning:
    'shadow-[0_0_0.75rem_color-mix(in_oklab,var(--color-warning)_60%,transparent)]',
  danger:
    'shadow-[0_0_0.75rem_color-mix(in_oklab,var(--color-danger)_60%,transparent)]',
};

const glow = (color: Color) => GLOW[color];

// Pressed: a see-through tint of its colour, never a solid fill, so the
// night sky shows through
const PRESSED: Record<Color, string> = {
  primary:
    'bg-primary/15 border-primary text-primary-bolder hover:bg-primary/25 hover:border-primary hover:text-primary-bolder active:bg-primary/35 active:border-primary active:text-primary-bolder',
  secondary:
    'bg-secondary/15 border-secondary text-secondary-bolder hover:bg-secondary/25 hover:border-secondary hover:text-secondary-bolder active:bg-secondary/35 active:border-secondary active:text-secondary-bolder',
  tertiary:
    'bg-tertiary/15 border-tertiary text-tertiary-bolder hover:bg-tertiary/25 hover:border-tertiary hover:text-tertiary-bolder active:bg-tertiary/35 active:border-tertiary active:text-tertiary-bolder',
  success:
    'bg-success/15 border-success text-success-bolder hover:bg-success/25 hover:border-success hover:text-success-bolder active:bg-success/35 active:border-success active:text-success-bolder',
  warning:
    'bg-warning/15 border-warning text-warning-bolder hover:bg-warning/25 hover:border-warning hover:text-warning-bolder active:bg-warning/35 active:border-warning active:text-warning-bolder',
  danger:
    'bg-danger/15 border-danger text-danger-bolder hover:bg-danger/25 hover:border-danger hover:text-danger-bolder active:bg-danger/35 active:border-danger active:text-danger-bolder',
};

// Not pressed: the same glassy grey for every colour
const RESTING =
  'bg-night-800/70 border-white/15 text-white/75 hover:bg-night-800/70 hover:border-white/40 hover:text-white active:bg-night-800/70 active:border-white/40 active:text-white';

const each = <T>(make: (color: Color) => T) =>
  Object.fromEntries(COLORS.map((color) => [color, make(color)])) as Record<
    Color,
    T
  >;

registerCustomStyles({
  // Pills, and the glow when pressed
  toggleButton: tv({
    extend: components.toggleButton,
    base: 'rounded-pill font-medium',
    variants: { isSelected: { true: '', false: '' } },
    defaultVariants: { size: 'sm' },
    compoundVariants: COLORS.flatMap((color) => [
      { color, isSelected: false, class: RESTING },
      { color, isSelected: true, class: `${PRESSED[color]} ${glow(color)}` },
    ]),
  }),

  // A solid button glows; an outline one doesn't
  button: tv({
    extend: components.button,
    base: 'font-semibold',
    compoundVariants: COLORS.map((color) => ({
      variant: 'solid' as const,
      color,
      class: glow(color),
    })),
  }),

  // The sliding indicator glows like a pressed toggle
  segmentedControl: tv({
    extend: components.segmentedControl,
    slots: {
      base: 'rounded-pill',
      indicator: 'rounded-pill',
      item: 'rounded-pill',
    },
    variants: {
      color: each((color) => ({ indicator: glow(color) })),
    },
  }),
});
