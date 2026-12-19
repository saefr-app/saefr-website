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
 * After every write, the responsive `srcset` candidates derived from the
 * refreshed captures/showcase downloads are regenerated from the new
 * sources (see `scripts/responsive-variants.mjs`); checked-in frame/comparison
 * art variants are left alone.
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
 * - Only the 12 photos in `scripts/showcase-photos.json` are shown: the
 *   live R2 manifest is fetched once, validated, curated (normalized
 *   timestamps, one date group), and served to the app via route
 *   interception. Section 2 assets are downloaded from the same manifest.
 * - Viewport sizes match the screen area inside the existing hero device
 *   frames exactly (laptop art 1296x877, screen 1104x756 at 96,24; phone art
 *   560x1146, screen 527x1121 at 17,13), so tile percentages map linearly
 *   onto the frame. See SCREEN_RECTS (percentages of each frame image).
 */

import { mkdir, readFile, stat, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';
import sharp from 'sharp';
import { generateResponsiveVariants } from './responsive-variants.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUT_DIR = path.join(ROOT, 'apps/web/public/landing');
const JSON_OUT = path.join(ROOT, 'apps/web/src/data/hero-captures.json');
const SHOWCASE_PATH = path.join(ROOT, 'scripts/showcase-photos.json');
const MEDIA_BASE = 'https://demo-media.saefr.app';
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

/** Same expansion the demo app applies: 16-char hex id -> RFC4122 v4 UUID. */
function hexToDemoUuid(hex) {
  const clean = String(hex).trim().toLowerCase();
  return `${clean.slice(0, 8)}-${clean.slice(8, 12)}-4000-8000-00000000${clean.slice(12, 16)}`;
}

/** Inverse of hexToDemoUuid (for fetching a tile's R2 asset by its DOM id). */
function demoUuidToHex(uuid) {
  const clean = String(uuid).replace(/-/g, '').toLowerCase();
  return clean.slice(0, 12) + clean.slice(-4);
}

async function loadShowcaseConfig() {
  const config = JSON.parse(await readFile(SHOWCASE_PATH, 'utf8'));
  const { cloudId, monitorIds } = config;
  // Dedupe preserving order (appended lists may repeat existing ids; the
  // demo app keys tiles by id, so duplicates must never reach it).
  const heroIds = [...new Set(config.heroIds ?? [])];
  if (heroIds.length < 12) {
    throw new Error(`showcase-photos.json: heroIds must contain at least 12 ids (got ${heroIds.length})`);
  }
  if (heroIds.length !== (config.heroIds ?? []).length) {
    console.log(
      `showcase-photos.json: deduped heroIds ${config.heroIds.length} -> ${heroIds.length}`,
    );
  }
  config.heroIds = heroIds;
  if (!Array.isArray(monitorIds) || monitorIds.length !== 6) {
    throw new Error('showcase-photos.json: monitorIds must contain exactly 6 ids');
  }
  if (!cloudId) throw new Error('showcase-photos.json: cloudId is missing');
  for (const id of [...monitorIds, cloudId]) {
    if (!heroIds.includes(id)) {
      throw new Error(`showcase-photos.json: id ${id} is not in heroIds`);
    }
  }
  return config;
}

/**
 * Fetch the live R2 manifest, validate every configured id exists (in
 * photos or trash), and build a curated manifest with ONLY the 12 hero
 * photos in configured order. Timestamps are normalized to descending
 * 5-minute steps from noon UTC on the newest hero photo's date, so all 12
 * form one cohesive date group and heroIds[0..2] are tiles 1-3.
 */
async function fetchCuratedManifest(config) {
  const res = await fetch(`${MEDIA_BASE}/manifest.json`);
  if (!res.ok) throw new Error(`Failed to fetch demo manifest: HTTP ${res.status}`);
  const manifest = await res.json();
  const byId = new Map();
  for (const item of [...(manifest.photos ?? []), ...(manifest.trash ?? [])]) {
    byId.set(String(item.id), item);
  }
  const needed = [...new Set([...config.heroIds, config.cloudId, ...config.monitorIds])];
  const missing = needed.filter((id) => !byId.has(id));
  if (missing.length) {
    throw new Error(`Showcase ids missing from ${MEDIA_BASE}/manifest.json: ${missing.join(', ')}`);
  }

  const stamps = config.heroIds.map((id) => {
    const item = byId.get(id);
    const t = Date.parse(item.takenAt ?? item.created_at ?? '');
    if (!Number.isFinite(t)) throw new Error(`Showcase photo ${id} has no usable timestamp`);
    return t;
  });
  const newest = new Date(Math.max(...stamps));
  const anchor = Date.parse(`${newest.toISOString().slice(0, 10)}T12:00:00.000Z`);

  const photos = config.heroIds.map((id, i) => {
    const ts = new Date(anchor - i * 5 * 60_000).toISOString();
    return { ...byId.get(id), takenAt: ts, created_at: ts, trashed_at: null };
  });
  const curated = {
    version: manifest.version ?? 1,
    generatedAt: new Date().toISOString(),
    counts: { photos: photos.length, trash: 0 },
    photos,
    trash: [],
  };
  return { curated, byId };
}

function mediaUrl(item) {
  const path = item.displayUrl || item.thumbUrl;
  if (!path) throw new Error(`Showcase photo ${item.id} has no displayUrl/thumbUrl`);
  return /^https?:\/\//i.test(path) ? path : `${MEDIA_BASE}/${path.replace(/^\/+/, '')}`;
}

/** Download Section 2 assets (cloud print + 3x2 monitor) resized via sharp. */
async function downloadShowcaseAssets(config, byId) {
  const jobs = [
    { file: 'showcase-cloud.webp', id: config.cloudId, size: 720 },
    ...config.monitorIds.map((id, i) => ({
      file: `showcase-monitor-${i + 1}.webp`,
      id,
      size: 640,
    })),
  ];
  for (const job of jobs) {
    const item = byId.get(job.id);
    const res = await fetch(mediaUrl(item));
    if (!res.ok) throw new Error(`Failed to download ${job.id} (${res.status}) for ${job.file}`);
    const buf = Buffer.from(await res.arrayBuffer());
    const out = path.join(OUT_DIR, job.file);
    await sharp(buf)
      .resize(job.size, job.size, { fit: 'cover' })
      .webp({ quality: 82, effort: 4 })
      .toFile(out);
    const { size } = await stat(out);
    console.log(`${job.file}: ${job.size}x${job.size} ${(size / 1024).toFixed(1)} KB (from ${job.id})`);
  }
  // Refresh the 320w showcase candidates from the downloads just written.
  await generateResponsiveVariants({
    outDir: OUT_DIR,
    sources: jobs.map((job) => job.file),
  });
}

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
    // With the curated 12-photo library the whole gallery fits the
    // viewport: it cannot scroll, so flush-at-top is the clean state
    // (no earlier group exists that could sliver into view).
    const stuck = Math.abs(
      heading.getBoundingClientRect().bottom - strip.getBoundingClientRect().bottom,
    ) > 4 && main.scrollTop === 0;
    if (stuck) main.scrollTop = 0;
    return {
      label: target.dataset.groupLabel,
      index: targetIndex,
      tileCount: best,
      mode: stuck ? 'top' : 'strip',
    };
  });
}

/**
 * Fail loudly if any tile from a date group earlier than the target
 * intersects the viewport below the sticky header
 * (tileRect.bottom > stickyHeaderBottom + 1), or if the pinned strip
 * title has not flipped to the target group.
 */
async function assertCleanTop(page, target) {
  if (target.mode === 'strip') {
    await page
      .waitForFunction(
        (label) => document.querySelector('.strip-title')?.textContent.trim() === label,
        target.label,
        { timeout: 5000 },
      )
      .catch(() => {});
  }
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
  if (target.mode === 'top') {
    // Flush-at-top fitted gallery: no scroll, heading visible in the body.
    const topState = await page.evaluate(() => ({
      scrollTop: document.querySelector('.panel-inset')?.scrollTop,
      headingTop: document
        .querySelector('section.photo-group h2')
        ?.getBoundingClientRect().top,
      stripBottom: document.querySelector('.panel-strip')?.getBoundingClientRect().bottom,
    }));
    if (topState.scrollTop !== 0) {
      throw new Error(`Expected flush-at-top (scrollTop=0), got ${topState.scrollTop}`);
    }
    if (!(topState.headingTop >= topState.stripBottom - 1)) {
      throw new Error(`Date heading clipped by sticky strip at flush top: ${JSON.stringify(topState)}`);
    }
    return report;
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
 * The first `count` tiles (DOM order) of the target group: tiles 1-3 are
 * the hero's selected (incoming) photos; the rest are existing library
 * photos the hero overlays and reflows (see exportHeroTiles). The first
 * `fullyCount` tiles must be fully visible; later ones may be partially
 * below the fold (their final positions are clipped by the screen rect
 * in the hero) but must intersect the viewport and be loaded.
 */
async function identifyTargetTiles(page, targetIndex, count, fullyCount) {
  const info = await page.evaluate(
    ([idx, n]) => {
      const sections = [...document.querySelectorAll('section.photo-group')];
      const target = sections[idx];
      if (!target) throw new Error(`target group section ${idx} not found`);
      const tiles = [...target.querySelectorAll('a.tile[data-asset-id]')].slice(0, n).map((a) => {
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
          intersects: r.width > 0 && r.bottom > 0 && r.top < innerHeight && r.right > 0 && r.left < innerWidth,
        };
      });
      return { label: target.dataset.groupLabel, tiles };
    },
    [targetIndex, count],
  );
  if (info.tiles.length < count) {
    throw new Error(
      `Target group "${info.label}" has only ${info.tiles.length} tiles (need ${count})`,
    );
  }
  info.tiles.forEach((t, i) => {
    if (!t.loaded) throw new Error(`Target tile ${t.id} (${t.label}) not loaded`);
    if (i < fullyCount && !t.fullyVisible) {
      throw new Error(`Target tile ${t.id} (${t.label}) not fully visible`);
    }
    if (i >= fullyCount && !t.intersects) {
      throw new Error(`Target tile ${t.id} (${t.label}) does not intersect viewport`);
    }
  });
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

/**
 * Crop group tiles out of an unhidden Retina screenshot as square WebPs
 * (hero-tile-1..N). Tiles partially below the screenshot bounds cannot be
 * extracted whole, so those are exported from their R2 display image
 * (same square cover crop the gallery tile shows).
 */
async function exportHeroTiles(shot, tiles, byId) {
  const meta = await sharp(shot).metadata();
  const exported = [];
  for (let i = 0; i < tiles.length; i++) {
    const { rect } = tiles[i];
    const file = `hero-tile-${i + 1}.webp`;
    // Incoming tiles render in the HUD/travellers at larger sizes; the
    // existing-grid overlays only ever show at gallery-tile size.
    const size = i < 3 ? 360 : 300;
    const left = Math.round(rect.x * DSF);
    const top = Math.round(rect.y * DSF);
    const width = Math.round(rect.width * DSF);
    const height = Math.round(rect.height * DSF);
    if (left + width <= meta.width && top + height <= meta.height) {
      await sharp(shot)
        .extract({ left, top, width, height })
        .resize(size, size, { fit: 'cover' })
        .webp({ quality: 82, effort: 4 })
        .toFile(path.join(OUT_DIR, file));
    } else {
      const item = byId.get(demoUuidToHex(tiles[i].id));
      if (!item) throw new Error(`No R2 asset for partial tile ${tiles[i].id}`);
      const res = await fetch(mediaUrl(item));
      if (!res.ok) throw new Error(`Failed to download partial tile ${tiles[i].id}: HTTP ${res.status}`);
      await sharp(Buffer.from(await res.arrayBuffer()))
        .resize(size, size, { fit: 'cover' })
        .webp({ quality: 82, effort: 4 })
        .toFile(path.join(OUT_DIR, file));
    }
    exported.push({
      file,
      assetId: tiles[i].id,
      label: tiles[i].label,
      alt: `${tiles[i].label} from the Saefr Photos demo library`,
    });
  }
  return exported;
}

async function capture(browser, base, spec, curated, byId) {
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
    timezoneId: 'UTC',
    ...spec.context,
  });
  const page = await context.newPage();
  // Serve only the curated 12-photo manifest; the UI still loads every
  // real WebP thumbnail/display image from demo-media.saefr.app.
  await page.route('**/manifest.json', (route) =>
    route.fulfill({
      status: 200,
      contentType: 'application/json',
      headers: { 'access-control-allow-origin': '*' },
      body: JSON.stringify(curated),
    }),
  );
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

    // Laptop captures overlay-manage the whole visible grid: the 3
    // incoming tiles plus as many existing tiles as are fully visible
    // (their finals extend 3 slots into the partially-visible next row,
    // clipped to the screen rect in the hero). Phone captures only need
    // the first 6 identified for ordering assertions.
    const groupCount = spec.hideTargetTiles ? tiles.length + 3 : 6;
    const targetInfo = await identifyTargetTiles(page, target.index, groupCount, tiles.length);
    // Group tiles must be exactly heroIds[0..groupCount-1] in order
    // (DOM uuid = hexToDemoUuid(id)).
    const expectedIds = curated.photos
      .slice(0, groupCount)
      .map((p) => hexToDemoUuid(p.id))
      .join(',');
    const actualIds = targetInfo.tiles.map((t) => t.id).join(',');
    if (actualIds !== expectedIds) {
      throw new Error(
        `Group tiles are not heroIds[0..${groupCount - 1}] in order.\n  expected: ${expectedIds}\n  actual:   ${actualIds}`,
      );
    }
    let heroTiles;
    let existingTiles;
    if (spec.exportTiles) {
      // Export from the unhidden Retina screenshot so crop/color match the
      // gallery exactly, before the laptop tiles are hidden below.
      const unhidden = await page.screenshot({ type: 'png' });
      const exported = await exportHeroTiles(unhidden, targetInfo.tiles, byId);
      heroTiles = exported.slice(0, 3);
      existingTiles = exported.slice(3);
    }
    if (spec.hideTargetTiles) {
      // Hide every overlay-managed tile (3 incoming + existing): the hero
      // overlays supply all of them, starting with the existing photos
      // already arranged from the first position, so no baked duplicates
      // and no empty holes anywhere in the visible grid.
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
    // Keep this capture's srcset candidates in sync with the fresh file.
    await generateResponsiveVariants({ outDir: OUT_DIR, sources: [spec.file] });
    const { size } = await stat(outPath);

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
      // Rects (in % of the screenshot) for every identified group tile,
      // including partially-visible finals beyond the fully-visible set.
      groupTileRects: targetInfo.tiles.map((t) => ({
        id: t.id,
        x: round2((t.rect.x / spec.viewport.width) * 100),
        y: round2((t.rect.y / spec.viewport.height) * 100),
        width: round2((t.rect.width / spec.viewport.width) * 100),
        height: round2((t.rect.height / spec.viewport.height) * 100),
      })),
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

  const config = await loadShowcaseConfig();
  const { curated, byId } = await fetchCuratedManifest(config);
  await downloadShowcaseAssets(config, byId);

  const browser = await chromium.launch();
  const results = [];
  try {
    for (const spec of CAPTURES) {
      const result = await capture(browser, base, spec, curated, byId);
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
  const expectedIds = heroSource.groupTiles.map((t) => t.id);
  for (const r of results) {
    const ids = r.groupTiles.map((t) => t.id);
    if (ids.join(',') !== expectedIds.slice(0, ids.length).join(',')) {
      throw new Error(`${r.key} group tiles are not a prefix of the exported group: ${ids.join(',')}`);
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
      groupTileRects: r.groupTileRects,
    };
  }
  const data = {
    generatedAt: new Date().toISOString(),
    sourceUrl: base,
    // Rendered gallery tile rects are % of each screenshot. Map onto a hero
    // device frame via screenRect (% of the frame image): frameX =
    // screenRect.left + tile.x/100 * screenRect.width (likewise for Y/size).
    screenRects: SCREEN_RECTS,
    // Single source of truth for the curated demo photos (scripts/showcase-photos.json).
    showcase: config,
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
