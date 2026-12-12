#!/usr/bin/env node
/**
 * Capture real Saefr Photos UI screenshots for the marketing hero.
 *
 * Drives the live demo (or a local saefr-photos build) with Playwright using
 * its `?heroCapture=1` mode, which applies `theme`/`layout`/`cols` in memory
 * and hides demo-only chrome. For each device/theme it scrolls the gallery
 * so the densest date group's heading bottom sits exactly at the sticky
 * strip's bottom edge — the previous group's last tile ends behind the
 * strip (zero sliver below it) and the pinned strip label flips to the
 * target group. It then waits for every visible thumbnail to load.
 *
 * The first 3 tiles of that target group are the hero's "selected" photos;
 * the next 3 are existing library photos. All 6 are exported as
 * `hero-tile-{1..6}.webp` (cropped from the unhidden Retina screenshot)
 * and, on laptop captures only, hidden with `visibility: hidden` before
 * the screenshot — the hero overlays supply all 6, starting with the
 * existing photos already arranged in the first row (no empty boxes, no
 * baked duplicates) and reflowing as the incoming photos land.
 * Screenshots are taken at deviceScaleFactor 2, encoded WebP via sharp,
 * and auto-measured tile rectangles (percentages of the screenshot) are
 * written to `apps/web/src/data/hero-captures.json` for the hero overlays.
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
    hideTargetTiles: true,
    exportTiles: true,
  },
  {
    key: 'laptopDark',
    device: 'laptop',
    theme: 'dark',
    file: 'hero-laptop-dark.webp',
    viewport: { width: 1104, height: 756 },
    params: { layout: 'square', cols: '5' },
    context: {},
    hideTargetTiles: true,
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

/**
 * Scroll so the densest date group's heading bottom sits exactly at the
 * sticky strip's bottom edge. The 40px heading then sits behind the 42px
 * strip, the previous group's last tile (whose bottom is the heading's top)
 * ends 40px above the strip bottom — zero sliver below the strip — the
 * target grid starts directly under the strip, and the app's pinned-label
 * logic (heading bottom <= strip bottom + 4) flips the strip title to the
 * target group.
 */
async function alignTargetGroup(page) {
  return page.evaluate(() => {
    const main = document.querySelector('.panel-inset');
    const strip = document.querySelector('.panel-strip');
    const sections = [...document.querySelectorAll('section.photo-group')];
    if (!main || !strip || !sections.length) {
      throw new Error('gallery sections or sticky strip not found');
    }
    let target = sections[0];
    let targetIndex = 0;
    let best = -1;
    sections.forEach((s, i) => {
      const n = s.querySelectorAll('a.tile[data-asset-id]').length;
      if (n > best) {
        best = n;
        target = s;
        targetIndex = i;
      }
    });
    const heading = target.querySelector('h2');
    if (!heading) throw new Error('target group heading not found');
    main.scrollTop +=
      heading.getBoundingClientRect().bottom - strip.getBoundingClientRect().bottom;
    return { label: target.dataset.groupLabel, index: targetIndex, tileCount: best };
  });
}

/**
 * Fail loudly if any tile from a date group earlier than the target
 * intersects the viewport below the sticky header
 * (tileRect.bottom > stickyHeaderBottom + 1), or if the pinned strip
 * title has not flipped to the target group.
 */
async function assertCleanTop(page, target) {
  await page
    .waitForFunction(
      (label) => document.querySelector('.strip-title')?.textContent.trim() === label,
      target.label,
      { timeout: 5000 },
    )
    .catch(() => {});
  const report = await page.evaluate((targetIndex) => {
    const strip = document.querySelector('.panel-strip');
    const stripBottom = strip.getBoundingClientRect().bottom;
    const sections = [...document.querySelectorAll('section.photo-group')];
    const leaks = [];
    sections.slice(0, targetIndex).forEach((s) => {
      s.querySelectorAll('a.tile[data-asset-id]').forEach((a) => {
        const r = a.getBoundingClientRect();
        if (r.bottom > stripBottom + 1 && r.top < innerHeight && r.bottom > 0) {
          leaks.push({ id: a.dataset.assetId, bottom: Math.round(r.bottom * 100) / 100 });
        }
      });
    });
    const heading = sections[targetIndex]?.querySelector('h2')?.getBoundingClientRect();
    return {
      stripBottom,
      headingBottom: heading?.bottom,
      stripTitle: document.querySelector('.strip-title')?.textContent.trim(),
      leakCount: leaks.length,
      leaks: leaks.slice(0, 5),
    };
  }, target.index);
  if (report.leakCount > 0) {
    throw new Error(
      `Earlier-group tile sliver below sticky header (stripBottom=${report.stripBottom}): ` +
        JSON.stringify(report.leaks),
    );
  }
  if (report.stripTitle !== target.label) {
    throw new Error(
      `Sticky strip title is "${report.stripTitle}", expected target group "${target.label}" ` +
        `(headingBottom=${report.headingBottom}, stripBottom=${report.stripBottom})`,
    );
  }
  return report;
}

/**
 * The first 6 tiles (DOM order) of the target group: tiles 1-3 are the
 * hero's selected (incoming) photos; tiles 4-6 are the existing library
 * photos the hero reflows around them (see exportHeroTiles).
 */
async function identifyTargetTiles(page, targetIndex) {
  const info = await page.evaluate((idx) => {
    const sections = [...document.querySelectorAll('section.photo-group')];
    const target = sections[idx];
    if (!target) throw new Error(`target group section ${idx} not found`);
    const tiles = [...target.querySelectorAll('a.tile[data-asset-id]')].slice(0, 6).map((a) => {
      const r = a.getBoundingClientRect();
      const img = a.querySelector('img');
      return {
        id: a.dataset.assetId,
        label: (a.getAttribute('aria-label') || '').replace(/^Open /, ''),
        rect: { x: r.x, y: r.y, width: r.width, height: r.height },
        loaded: !!img && img.complete && img.naturalWidth > 0,
        fullyVisible:
          r.width > 0 && r.height > 0 && r.left >= 0 && r.top >= 0 &&
          r.right <= innerWidth && r.bottom <= innerHeight,
      };
    });
    return { label: target.dataset.groupLabel, tiles };
  }, targetIndex);
  if (info.tiles.length < 6) {
    throw new Error(
      `Target group "${info.label}" has only ${info.tiles.length} tiles (need 6: 3 incoming + 3 existing)`,
    );
  }
  for (const t of info.tiles) {
    if (!t.loaded) throw new Error(`Target tile ${t.id} (${t.label}) not loaded`);
    if (!t.fullyVisible) throw new Error(`Target tile ${t.id} (${t.label}) not fully visible`);
  }
  return info;
}

/** Hide the target tiles in place (layout geometry unchanged) for laptop captures. */
async function hideTargetTiles(page, ids) {
  await page.evaluate((hideIds) => {
    for (const id of hideIds) {
      const el = document.querySelector(`a.tile[data-asset-id="${id}"]`);
      if (el) el.style.visibility = 'hidden';
    }
  }, ids);
  await page.waitForTimeout(300);
}

/** Crop the 6 group tiles out of an unhidden Retina screenshot as square WebPs (hero-tile-1..6). */
async function exportHeroTiles(shot, tiles) {
  const exported = [];
  for (let i = 0; i < tiles.length; i++) {
    const { rect } = tiles[i];
    const file = `hero-tile-${i + 1}.webp`;
    await sharp(shot)
      .extract({
        left: Math.round(rect.x * DSF),
        top: Math.round(rect.y * DSF),
        width: Math.round(rect.width * DSF),
        height: Math.round(rect.height * DSF),
      })
      .resize(360, 360, { fit: 'cover' })
      .webp({ quality: 82, effort: 4 })
      .toFile(path.join(OUT_DIR, file));
    exported.push({
      file,
      assetId: tiles[i].id,
      label: tiles[i].label,
      alt: `${tiles[i].label} from the Saefr Photos demo library`,
    });
  }
  return exported;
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
    const target = await alignTargetGroup(page);
    await page.waitForLoadState('networkidle', { timeout: 30000 }).catch(() => {});
    await waitForVisibleImages(page);
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(500);
    await assertCleanTop(page, target);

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

    const targetInfo = await identifyTargetTiles(page, target.index);
    let heroTiles;
    let existingTiles;
    if (spec.exportTiles) {
      // Export from the unhidden Retina screenshot so crop/color match the
      // gallery exactly, before the laptop tiles are hidden below.
      const unhidden = await page.screenshot({ type: 'png' });
      const exported = await exportHeroTiles(unhidden, targetInfo.tiles);
      heroTiles = exported.slice(0, 3);
      existingTiles = exported.slice(3, 6);
    }
    if (spec.hideTargetTiles) {
      // Hide all 6 group tiles (3 incoming + 3 existing): the hero overlays
      // supply every one of them, starting with the existing photos already
      // arranged in the first row, so no baked duplicates or empty boxes.
      await hideTargetTiles(page, targetInfo.tiles.map((t) => t.id));
    }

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
      targetLabel: targetInfo.label,
      targetTiles: targetInfo.tiles.slice(0, 3).map((t) => ({ id: t.id, label: t.label })),
      groupTiles: targetInfo.tiles.map((t) => ({ id: t.id, label: t.label })),
      ...(heroTiles ? { heroTiles, existingTiles } : {}),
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

  // The same 3 target tiles (same assets, same order) must be identified in
  // every capture; the exported hero-tile crops come from the capture that
  // exported them (laptop light).
  const heroSource = results.find((r) => r.heroTiles);
  if (!heroSource) throw new Error('No capture exported hero tiles');
  const expectedIds = heroSource.groupTiles.map((t) => t.id).join(',');
  for (const r of results) {
    if (r.groupTiles.map((t) => t.id).join(',') !== expectedIds) {
      throw new Error(
        `${r.key} group tiles differ: ${r.groupTiles.map((t) => t.id).join(',')} vs ${expectedIds}`,
      );
    }
  }
  console.log(
    `target group "${heroSource.targetLabel}": ${heroSource.heroTiles.map((h) => h.label).join(', ')}`,
  );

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
    // The 3 real demo photos the hero animates (travellers, laptop slots,
    // processing HUD). Cropped from the unhidden laptop capture.
    heroTiles: heroSource.heroTiles,
    // The next 3 existing group photos: shown already arranged in the
    // laptop grid before arrival, then reflowed right/down as the incoming
    // photos land. Also cropped from the unhidden laptop capture.
    existingTiles: heroSource.existingTiles,
    captures,
  };
  await writeFile(JSON_OUT, `${JSON.stringify(data, null, 2)}\n`);
  console.log(`Wrote ${path.relative(ROOT, JSON_OUT)}`);
}

main().catch((err) => {
  console.error(`capture-hero failed: ${err.message}`);
  process.exit(1);
});
