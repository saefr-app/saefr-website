#!/usr/bin/env node
/**
 * Capture real Saefr Photos UI screenshots for the marketing hero.
 *
 * Drives the live demo (or a local saefr-photos build) with Playwright using
 * its `?heroCapture=1` mode, which applies `theme`/`layout`/`cols` in memory
 * and hides demo-only chrome. For each device/theme it scrolls the gallery
 * to its densest date group, waits for every visible thumbnail to load, then
 * screenshots at deviceScaleFactor 2, encodes WebP via sharp, and writes
 * auto-measured tile rectangles (percentages of the screenshot) to
 * `apps/web/src/data/hero-captures.json` for the hero overlays.
 *
 * Usage:
 *   npm run capture:hero
 *   npm run capture:hero -- --url http://localhost:5173
 *   HERO_CAPTURE_URL=http://localhost:4173 npm run capture:hero
 *
 * Notes:
 * - The demo root `/` redirects to `/photos` and drops the query string,
 *   which would leak demo chrome into captures. A bare origin is therefore
 *   expanded to `<origin>/photos` (an explicit `/photos` path is kept).
 * - Never use 127.0.0.1: the demo R2 CORS allow-list covers `localhost`
 *   and `demo.saefr.app` only.
 * - Viewport sizes match the screen area inside the existing hero device
 *   frames exactly (laptop art 1296x877, screen 1104x756 at 96,24; phone art
 *   560x1146, screen 527x1121 at 17,13), so tile percentages map linearly
 *   onto the frame. See SCREEN_RECTS (percentages of each frame image).
 */

import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';
import sharp from 'sharp';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUT_DIR = path.join(ROOT, 'apps/web/public/landing');
const JSON_OUT = path.join(ROOT, 'apps/web/src/data/hero-captures.json');
const DSF = 2;

/** Screen rect inside each frame image, in % of the frame dimensions. */
const SCREEN_RECTS = {
  laptop: { left: 7.41, top: 2.74, width: 85.19, height: 86.21 },
  phone: { left: 3.04, top: 1.13, width: 94.11, height: 97.82 },
};

const CAPTURES = [
  {
    key: 'laptopLight',
    device: 'laptop',
    theme: 'light',
    file: 'hero-laptop-light.webp',
    viewport: { width: 1104, height: 756 },
    // Square grid at 5 across the desktop gallery: dense, readable at hero
    // size. (Justified rows are a fixed 280px tall, which leaves the
    // date-grouped demo library looking sparse.)
    params: { layout: 'square', cols: '5' },
    context: {},
  },
  {
    key: 'laptopDark',
    device: 'laptop',
    theme: 'dark',
    file: 'hero-laptop-dark.webp',
    viewport: { width: 1104, height: 756 },
    params: { layout: 'square', cols: '5' },
    context: {},
  },
  {
    key: 'phoneLight',
    device: 'phone',
    theme: 'light',
    file: 'hero-phone-light.webp',
    viewport: { width: 393, height: 836 },
    params: { layout: 'square', cols: '3' },
    context: { isMobile: true, hasTouch: true },
  },
  {
    key: 'phoneDark',
    device: 'phone',
    theme: 'dark',
    file: 'hero-phone-dark.webp',
    viewport: { width: 393, height: 836 },
    params: { layout: 'square', cols: '3' },
    context: { isMobile: true, hasTouch: true },
  },
];

function resolveBaseUrl() {
  const argv = process.argv.slice(2);
  let url = process.env.HERO_CAPTURE_URL || 'https://demo.saefr.app';
  for (let i = 0; i < argv.length; i++) {
    if (argv[i] === '--url' && argv[i + 1]) url = argv[++i];
  }
  const parsed = new URL(url);
  if (parsed.hostname === '127.0.0.1') {
    throw new Error(
      'Refusing 127.0.0.1: demo R2 CORS allows localhost / demo.saefr.app only. Use http://localhost:<port>.',
    );
  }
  if (parsed.pathname === '/' || parsed.pathname === '') parsed.pathname = '/photos';
  parsed.search = '';
  parsed.hash = '';
  return parsed.toString().replace(/\/$/, '');
}

const round2 = (n) => Math.round(n * 100) / 100;

async function waitForVisibleImages(page, timeoutMs = 30000) {
  const deadline = Date.now() + timeoutMs;
  for (;;) {
    const pending = await page.evaluate(() => {
      const visible = [];
      for (const a of document.querySelectorAll('a.tile[data-asset-id]')) {
        const r = a.getBoundingClientRect();
        const inside =
          r.width > 0 && r.left >= 0 && r.top >= 0 &&
          r.right <= innerWidth && r.bottom <= innerHeight;
        if (!inside) continue;
        const img = a.querySelector('img');
        visible.push({ id: a.dataset.assetId, loaded: !!img && img.complete && img.naturalWidth > 0 });
      }
      return visible.filter((v) => !v.loaded).map((v) => v.id);
    });
    if (pending.length === 0) return;
    if (Date.now() > deadline) {
      throw new Error(`Visible gallery images never loaded: ${pending.join(', ')}`);
    }
    await page.waitForTimeout(300);
  }
}

async function assertNoDemoChrome(page) {
  const leaks = await page.evaluate(() => {
    const found = [];
    const text = document.body?.innerText ?? '';
    if (text.includes('DEMO MODE')) found.push('DEMO MODE card');
    if (text.includes('Exit demo')) found.push('Exit demo control');
    for (const el of document.querySelectorAll('span, a, button, div')) {
      if (el.childElementCount === 0 && el.textContent.trim() === 'Demo') {
        const r = el.getBoundingClientRect();
        const style = getComputedStyle(el);
        if (r.width > 0 && r.height > 0 && style.visibility !== 'hidden' && style.display !== 'none') {
          found.push('mobile Demo pill');
          break;
        }
      }
    }
    return found;
  });
  if (leaks.length) {
    throw new Error(`Demo chrome leaked into capture: ${leaks.join(', ')} (is heroCapture=1 on /photos?)`);
  }
}

async function measureTiles(page) {
  return page.evaluate(() => {
    const tiles = [];
    for (const a of document.querySelectorAll('a.tile[data-asset-id]')) {
      const r = a.getBoundingClientRect();
      const fullyVisible =
        r.width > 0 && r.height > 0 &&
        r.left >= 0 && r.top >= 0 &&
        r.right <= innerWidth && r.bottom <= innerHeight;
      if (!fullyVisible) continue;
      const img = a.querySelector('img');
      if (!img || !img.complete || img.naturalWidth === 0) continue;
      tiles.push({
        id: a.dataset.assetId,
        x: Math.round((r.left / innerWidth) * 100 * 100) / 100,
        y: Math.round((r.top / innerHeight) * 100 * 100) / 100,
        width: Math.round((r.width / innerWidth) * 100 * 100) / 100,
        height: Math.round((r.height / innerHeight) * 100 * 100) / 100,
      });
    }
    tiles.sort((a, b) => a.y - b.y || a.x - b.x);
    return tiles;
  });
}

async function scrollToDensestGroup(page) {
  await page.evaluate(() => {
    const groups = [...document.querySelectorAll('[data-gallery-layout]')];
    if (!groups.length) return;
    groups.sort(
      (a, b) =>
        b.querySelectorAll('a.tile[data-asset-id]').length -
        a.querySelectorAll('a.tile[data-asset-id]').length,
    );
    const main = document.querySelector('.panel-inset');
    const target = groups[0];
    if (main) {
      const r = target.getBoundingClientRect();
      const cr = main.getBoundingClientRect();
      // Leave room for the group's date heading below the 42px sticky strip.
      main.scrollTop += r.top - cr.top - 92;
    } else {
      target.scrollIntoView({ block: 'start' });
    }
  });
}

async function capture(browser, base, spec) {
  const params = new URLSearchParams({
    heroCapture: '1',
    theme: spec.theme,
    layout: spec.params.layout,
    cols: spec.params.cols,
  });
  const url = `${base}?${params}`;

  const errors = [];
  const failedImages = [];
  const context = await browser.newContext({
    viewport: spec.viewport,
    deviceScaleFactor: DSF,
    colorScheme: spec.theme,
    reducedMotion: 'reduce',
    ...spec.context,
  });
  const page = await context.newPage();
  page.on('console', (msg) => {
    if (msg.type() === 'error') errors.push(msg.text());
  });
  page.on('pageerror', (err) => errors.push(String(err)));
  page.on('requestfailed', (req) => {
    if (req.resourceType() === 'image') failedImages.push(req.url());
  });
  page.on('response', (res) => {
    if (res.status() >= 400 && res.request().resourceType() === 'image') {
      failedImages.push(`${res.status()} ${res.url()}`);
    }
  });

  try {
    await page.goto(url, { waitUntil: 'networkidle', timeout: 60000 });
    await page.evaluate(() => document.fonts.ready);
    await scrollToDensestGroup(page);
    await page.waitForLoadState('networkidle', { timeout: 30000 }).catch(() => {});
    await waitForVisibleImages(page);
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(500);

    const state = await page.evaluate(() => ({
      theme: document.documentElement.dataset.theme,
      layout: document.querySelector('[data-gallery-layout]')?.dataset.galleryLayout,
    }));
    if (state.theme !== spec.theme) {
      throw new Error(`Expected theme=${spec.theme}, got ${state.theme} at ${url}`);
    }
    if (state.layout !== spec.params.layout) {
      throw new Error(`Expected layout=${spec.params.layout}, got ${state.layout} at ${url}`);
    }
    await assertNoDemoChrome(page);
    if (errors.length) throw new Error(`Console/page errors: ${errors.join(' | ')}`);
    if (failedImages.length) throw new Error(`Failed image requests: ${failedImages.join(' | ')}`);

    const tiles = await measureTiles(page);
    if (!tiles.length) throw new Error(`No visible gallery tiles measured at ${url}`);

    const shot = await page.screenshot({ type: 'png' });
    const meta = await sharp(shot).metadata();
    const expected = {
      width: spec.viewport.width * DSF,
      height: spec.viewport.height * DSF,
    };
    if (meta.width !== expected.width || meta.height !== expected.height) {
      throw new Error(`Unexpected screenshot size ${meta.width}x${meta.height}, expected ${expected.width}x${expected.height}`);
    }
    const outPath = path.join(OUT_DIR, spec.file);
    await sharp(shot).webp({ quality: 80, effort: 4 }).toFile(outPath);
    const { size } = await import('node:fs/promises').then((m) => m.stat(outPath));

    return {
      key: spec.key,
      device: spec.device,
      theme: spec.theme,
      file: spec.file,
      url,
      viewport: { width: spec.viewport.width, height: spec.viewport.height, deviceScaleFactor: DSF },
      dimensions: { width: meta.width, height: meta.height },
      bytes: size,
      tiles,
    };
  } finally {
    await context.close();
  }
}

async function main() {
  const base = resolveBaseUrl();
  await mkdir(OUT_DIR, { recursive: true });
  await mkdir(path.dirname(JSON_OUT), { recursive: true });

  const browser = await chromium.launch();
  const results = [];
  try {
    for (const spec of CAPTURES) {
      const result = await capture(browser, base, spec);
      results.push(result);
      console.log(
        `${result.key}: ${result.dimensions.width}x${result.dimensions.height} ` +
          `${(result.bytes / 1024).toFixed(1)} KB, ${result.tiles.length} tiles -> ${result.file}`,
      );
    }
  } finally {
    await browser.close();
  }

  const captures = {};
  for (const r of results) {
    captures[r.key] = {
      file: r.file,
      theme: r.theme,
      device: r.device,
      url: r.url,
      viewport: r.viewport,
      dimensions: r.dimensions,
      bytes: r.bytes,
      tiles: r.tiles,
    };
  }
  const data = {
    generatedAt: new Date().toISOString(),
    sourceUrl: base,
    // Rendered gallery tile rects are % of each screenshot. Map onto a hero
    // device frame via screenRect (% of the frame image): frameX =
    // screenRect.left + tile.x/100 * screenRect.width (likewise for Y/size).
    screenRects: SCREEN_RECTS,
    captures,
  };
  await writeFile(JSON_OUT, `${JSON.stringify(data, null, 2)}\n`);
  console.log(`Wrote ${path.relative(ROOT, JSON_OUT)}`);
}

main().catch((err) => {
  console.error(`capture-hero failed: ${err.message}`);
  process.exit(1);
});
