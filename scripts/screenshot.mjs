// Screenshots with the installed Chrome (no browser download needed).
//
//   pnpm screenshot
//     The README picture: builds the app, serves it, and puts three phone
//     views of a sample family side by side in phone frames, in
//     docs/screenshots.jpg.
//
//   pnpm screenshot <url> <out.png> [width] [height]
//     One page of a running app as a PNG, with the console's errors.
import { chromium } from 'playwright';
import { build, preview } from 'vite';

async function one(url, out, width = '1440', height = '1000') {
  const page = await browser.newPage({
    viewport: { width: Number(width), height: Number(height) },
  });
  const errors = watch(page);

  await page.goto(url, { waitUntil: 'networkidle' });
  await page.waitForTimeout(800);
  await page.screenshot({ path: out, fullPage: true });
  console.log(errors.join('\n') || 'no errors');
}

// A family of four for three days, bought before the advance sale ends:
// Mum skis, Dad hikes and goes up the Jungfraujoch with his Half Fare card,
// Mia (6-15) sledges, Leo (under 6) skis for free
const FAMILY = 'who=A-S.A-HJ-h.C-L.I-S&trip=3.a&names=Mum,Dad,Mia,Leo';

// What each phone shows: the page, and where to scroll to
const SHOTS = [
  { lang: 'en', scrollTo: null },
  { lang: 'en', scrollTo: '#scoreboard', above: 12 },
  { lang: 'ja', scrollTo: '[data-test-days]', above: 40 },
];

// A phone, and the status bar at its top that the notch sits in
const PHONE = { width: 390, height: 844 };
const STATUS_BAR = 48;

const OUT = 'docs/screenshots.jpg';

async function showcase() {
  await build({ logLevel: 'warn', mode: 'production' });
  const server = await preview({ preview: { port: 0 }, logLevel: 'warn' });
  const base = server.resolvedUrls.local[0];
  const shots = [];

  try {
    for (const { lang, scrollTo, above = 0 } of SHOTS) {
      const page = await browser.newPage({
        viewport: { width: PHONE.width, height: PHONE.height - STATUS_BAR },
        deviceScaleFactor: 3,
        isMobile: true,
        hasTouch: true,
      });
      const errors = watch(page);

      await page.goto(`${base}?${FAMILY}&lang=${lang}`, {
        waitUntil: 'networkidle',
      });
      if (scrollTo) {
        await page
          .locator(scrollTo)
          .first()
          .evaluate((el, above) => {
            el.scrollIntoView({ block: 'start', behavior: 'instant' });
            el.ownerDocument.defaultView.scrollBy(0, -above);
          }, above);
      }
      await page.waitForTimeout(800);
      shots.push((await page.screenshot()).toString('base64'));
      if (errors.length) console.log(`${lang}:`, errors.join('\n'));
      await page.close();
    }
  } finally {
    server.httpServer.close();
  }

  const page = await browser.newPage({
    viewport: { width: 1400, height: 900 },
    deviceScaleFactor: 2,
  });

  await page.setContent(frames(shots));
  await page
    .locator('main')
    .screenshot({ path: OUT, type: 'jpeg', quality: 88 });
  console.log(OUT);
}

// Three phones on a night sky with a striped sun behind the middle one
function frames(shots) {
  const phones = shots
    .map(
      (png) => `
        <div class="phone">
          <div class="screen">
            <div class="status"><div class="notch"></div></div>
            <img src="data:image/png;base64,${png}" alt="" />
          </div>
        </div>`,
    )
    .join('');

  return `<!doctype html>
    <style>
      body { margin: 0; }
      main {
        display: flex; gap: 48px; justify-content: center; align-items: center;
        padding: 64px 72px; width: fit-content; position: relative;
        overflow: hidden;
        background:
          radial-gradient(circle at 50% 46%, #ff7a18 0 160px, transparent 161px),
          linear-gradient(#0b0420, #2a0a4a 70%, #ff2bd655);
      }
      main::after {
        content: ''; position: absolute; inset: 55% 0 0;
        background: repeating-linear-gradient(#0b042000 0 14px, #0b0420 14px 22px);
      }
      .phone {
        position: relative; z-index: 1;
        width: ${PHONE.width}px; height: ${PHONE.height}px;
        padding: 14px; border-radius: 58px; background: #111;
        box-shadow:
          0 0 0 2px #3a3a3a, 0 0 0 4px #000,
          0 0 40px #ff2bd666, 0 0 90px #22f3ff33;
      }
      .screen {
        display: flex; flex-direction: column; height: 100%;
        border-radius: 44px; overflow: hidden; background: #0b0420;
      }
      .status {
        flex: none; height: ${STATUS_BAR}px;
        display: grid; place-items: center;
      }
      .notch { width: 110px; height: 30px; border-radius: 20px; background: #000; }
      .screen img { display: block; width: 100%; flex: 1; min-height: 0; }
      .phone:nth-child(2) { translate: 0 -24px; }
    </style>
    <main>${phones}</main>`;
}

function watch(page) {
  const errors = [];

  page.on('console', (m) => {
    if (m.type() === 'error' || m.type() === 'warning') {
      errors.push(`${m.type()}: ${m.text()}`);
    }
  });
  page.on('pageerror', (e) => errors.push(`pageerror: ${e.message}`));

  return errors;
}

// Last, so every constant above is set
const browser = await chromium.launch({ channel: 'chrome' });

try {
  if (process.argv.length > 2) {
    await one(...process.argv.slice(2));
  } else {
    await showcase();
  }
} finally {
  await browser.close();
}
