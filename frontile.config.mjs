// Frontile's theme for Jungfrau Kung Fare: 1985 neon on a night sky. Only the
// dark theme is used (<html class="dark">); every component takes its colours
// from here, so the components themselves need no classes.
//   primary    hot pink     what you picked, the main actions
//   secondary  electric cyan  ages, days, headings
//   tertiary   sunset orange
//   success    laser green  prices, low season
//   warning    neon gold    travel cards, things that change the price
//   danger     red          removing, impossible
import { frontile } from '@frontile/theme/plugin';

// One neon colour as Frontile's levels: fills from faint to pressed, then the
// inks that stay legible on the night sky
const neon = (fill, [subtle, muted, mild, firm, strong, bolder]) => ({
  subtle,
  muted,
  soft: `${fill}33`,
  mild,
  DEFAULT: fill,
  firm,
  strong,
  bolder,
});

export default frontile({
  defaultTheme: 'dark',
  themes: {
    dark: {
      colors: {
        primary: neon('#ff2bd6', [
          '#3a0a33',
          '#5c0f52',
          '#d61fb3',
          '#ff6fe2',
          '#ff8fe9',
          '#ffd1f6',
        ]),
        secondary: neon('#22f3ff', [
          '#06323a',
          '#0a4f5a',
          '#18c3cc',
          '#7af8ff',
          '#a5fbff',
          '#e0feff',
        ]),
        tertiary: neon('#ff7a18', [
          '#3d1d05',
          '#663009',
          '#cc6213',
          '#ffa05c',
          '#ffbd8a',
          '#ffe6d3',
        ]),
        success: neon('#39ff14', [
          '#0c3307',
          '#145a0c',
          '#2ecc10',
          '#7dff63',
          '#a6ff95',
          '#dcffd4',
        ]),
        warning: neon('#ffe600', [
          '#3a3400',
          '#5c5200',
          '#ccb800',
          '#fff066',
          '#fff38a',
          '#fffbd1',
        ]),
        danger: neon('#ff3355', [
          '#3d0a14',
          '#661022',
          '#cc2944',
          '#ff7088',
          '#ff99aa',
          '#ffd6dd',
        ]),
        surface: {
          app: '#05010f',
          canvas: '#0b0420',
          card: '#16093599',
          table: '#160935',
          drawer: '#0b0420',
          input: '#05010f80',
          modal: '#0b0420',
        },
      },
    },
  },
});
