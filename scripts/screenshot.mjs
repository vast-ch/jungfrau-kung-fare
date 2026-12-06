// A page of the running app as a PNG, with the console's errors:
//   node scripts/screenshot.mjs <url> <out.png> [width] [height]
import { chromium } from 'playwright';

const [url, out, width = '1440', height = '1000'] = process.argv.slice(2);
// The Chrome that's installed: no browser download needed
const browser = await chromium.launch({ channel: 'chrome' });
const page = await browser.newPage({
  viewport: { width: Number(width), height: Number(height) },
});
const errors = [];

page.on('console', (m) => {
  if (m.type() === 'error' || m.type() === 'warning') {
    errors.push(`${m.type()}: ${m.text()}`);
  }
});
page.on('pageerror', (e) => errors.push(`pageerror: ${e.message}`));
await page.goto(url, { waitUntil: 'networkidle' });
await page.waitForTimeout(800);
await page.screenshot({ path: out, fullPage: true });
console.log(errors.join('\n') || 'no errors');
await browser.close();
