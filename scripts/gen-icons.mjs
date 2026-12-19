// Renders the app icon (an original SVG) to the PNG sizes a PWA needs.
// Usage: npm run icons   (uses the locally installed Playwright Chromium)
import { chromium } from 'playwright';
import { mkdirSync } from 'node:fs';

const icon = (maskable) => `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width="512" height="512">
  <defs>
    <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#5B42A8"/><stop offset="1" stop-color="#3A2A75"/>
    </linearGradient>
  </defs>
  <rect width="512" height="512" ${maskable ? '' : 'rx="112"'} fill="url(#g)"/>
  <g transform="translate(256 262) scale(${maskable ? 0.72 : 0.9}) translate(-256 -262)">
    <path d="M120 360 C 60 300, 90 170, 190 150" stroke="#CFF4E7" stroke-width="18" fill="none" stroke-linecap="round" opacity=".9"/>
    <path d="M256 70 L304 186 L430 194 L333 274 L365 398 L256 330 L147 398 L179 274 L82 194 L208 186 Z" fill="#FFC2DA" stroke="#F27BAA" stroke-width="16" stroke-linejoin="round"/>
    <circle cx="222" cy="262" r="15" fill="#20243A"/><circle cx="290" cy="262" r="15" fill="#20243A"/>
    <path d="M226 302 Q256 328 286 302" stroke="#20243A" stroke-width="13" fill="none" stroke-linecap="round"/>
    <circle cx="198" cy="292" r="13" fill="#F27BAA" opacity=".55"/><circle cx="314" cy="292" r="13" fill="#F27BAA" opacity=".55"/>
  </g>
</svg>`;

const out = [
  ['public/icons/icon-192.png', 192, false],
  ['public/icons/icon-512.png', 512, false],
  ['public/icons/maskable-512.png', 512, true],
  ['public/apple-touch-icon.png', 180, true],
];

mkdirSync('public/icons', { recursive: true });
const browser = await chromium.launch();
const page = await browser.newPage();
for (const [file, size, maskable] of out) {
  await page.setViewportSize({ width: size, height: size });
  await page.setContent(`<html><body style="margin:0;background:transparent">${icon(maskable).replace('width="512" height="512"', `width="${size}" height="${size}"`)}</body></html>`);
  await page.locator('svg').screenshot({ path: file, omitBackground: true });
  console.log('wrote', file);
}
await browser.close();
