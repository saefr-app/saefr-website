#!/usr/bin/env node
/**
 * Generate the responsive `srcset` variants under `apps/web/public/landing`
 * from their full-size sources, preserving each candidate's width descriptor
 * and aspect ratio (width-only resize; height follows the source).
 *
 * Ownership follows `scripts/capture-hero.mjs`: a capture refresh rewrites
 * the hero screen captures (`hero-phone-*`, `hero-laptop-*`) and the Section 2
 * showcase downloads (`showcase-cloud`, `showcase-monitor-1..6`), so the
 * capture script regenerates only those candidates' variants — see
 * `generateResponsiveVariants({ sources })`. The device frames
 * (`phone-*`, `laptop-*`) and comparison art (`cloud`, `lens`, `archive`)
 * are checked-in art that a capture never rewrites; their variants are
 * listed here so they can be rebuilt when that art changes, but a capture
 * refresh deliberately leaves them alone. Sources are never written.
 *
 * Widths must stay in sync with the `srcSet` helpers in
 * `apps/web/src/components/sections/HeroSection.tsx` and
 * `CompareSection.tsx`.
 *
 * Usage:
 *   node scripts/responsive-variants.mjs [--dir <landing-dir>]
 *
 * Encoding matches the hero captures in capture-hero.mjs (WebP q80/e4).
 */

import { stat } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import sharp from 'sharp';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export const DEFAULT_OUT_DIR = path.join(ROOT, 'apps/web/public/landing');

/** `{ source, width, file }`: `file` is `source` resized to `width`px. */
export const RESPONSIVE_VARIANTS = [
  // Hero screen captures — sources rewritten by capture-hero.mjs.
  { source: 'hero-phone-light.webp', width: 400, file: 'hero-phone-light-400.webp' },
  { source: 'hero-phone-dark.webp', width: 400, file: 'hero-phone-dark-400.webp' },
  { source: 'hero-laptop-light.webp', width: 768, file: 'hero-laptop-light-768.webp' },
  { source: 'hero-laptop-light.webp', width: 1296, file: 'hero-laptop-light-1296.webp' },
  { source: 'hero-laptop-dark.webp', width: 768, file: 'hero-laptop-dark-768.webp' },
  { source: 'hero-laptop-dark.webp', width: 1296, file: 'hero-laptop-dark-1296.webp' },
  // Showcase downloads — sources rewritten by capture-hero.mjs.
  { source: 'showcase-cloud.webp', width: 320, file: 'showcase-cloud-320.webp' },
  ...[1, 2, 3, 4, 5, 6].map((n) => ({
    source: `showcase-monitor-${n}.webp`,
    width: 320,
    file: `showcase-monitor-${n}-320.webp`,
  })),
  // Device frames — checked-in art, not rewritten by capture-hero.mjs.
  { source: 'phone-light.webp', width: 280, file: 'phone-light-280.webp' },
  { source: 'phone-light.webp', width: 420, file: 'phone-light-420.webp' },
  { source: 'phone-dark.webp', width: 280, file: 'phone-dark-280.webp' },
  { source: 'phone-dark.webp', width: 420, file: 'phone-dark-420.webp' },
  { source: 'laptop-light.webp', width: 480, file: 'laptop-light-480.webp' },
  { source: 'laptop-light.webp', width: 800, file: 'laptop-light-800.webp' },
  { source: 'laptop-dark.webp', width: 480, file: 'laptop-dark-480.webp' },
  { source: 'laptop-dark.webp', width: 800, file: 'laptop-dark-800.webp' },
  // Comparison art — checked-in art, not rewritten by capture-hero.mjs.
  { source: 'cloud.webp', width: 450, file: 'cloud-450.webp' },
  { source: 'lens.webp', width: 400, file: 'lens-400.webp' },
  { source: 'archive.webp', width: 450, file: 'archive-450.webp' },
];

/**
 * (Re)generate variants in `outDir`. When `sources` is given, only variants
 * whose source is listed are regenerated (capture-hero passes the files it
 * just wrote); otherwise every candidate in RESPONSIVE_VARIANTS is rebuilt.
 * Returns the generated files with their dimensions.
 */
export async function generateResponsiveVariants({ outDir = DEFAULT_OUT_DIR, sources } = {}) {
  const wanted = sources ? new Set(sources) : null;
  const generated = [];
  for (const variant of RESPONSIVE_VARIANTS) {
    if (wanted && !wanted.has(variant.source)) continue;
    if (variant.file === variant.source) {
      throw new Error(`Responsive variant ${variant.file} would overwrite its source`);
    }
    const srcPath = path.join(outDir, variant.source);
    const outPath = path.join(outDir, variant.file);
    const meta = await sharp(srcPath).metadata();
    if (!meta.width || !meta.height) {
      throw new Error(`Cannot read dimensions of ${variant.source}`);
    }
    if (variant.width >= meta.width) {
      throw new Error(
        `${variant.file}: width ${variant.width} is not smaller than source ` +
          `${variant.source} (${meta.width}px); fix the width descriptor or source`,
      );
    }
    await sharp(srcPath)
      .resize(variant.width)
      .webp({ quality: 80, effort: 4 })
      .toFile(outPath);
    const outMeta = await sharp(outPath).metadata();
    const expectedHeight = Math.round((variant.width * meta.height) / meta.width);
    if (outMeta.width !== variant.width || Math.abs(outMeta.height - expectedHeight) > 1) {
      throw new Error(
        `${variant.file}: expected ${variant.width}x~${expectedHeight} from ` +
          `${variant.source} (${meta.width}x${meta.height}), got ${outMeta.width}x${outMeta.height}`,
      );
    }
    const { size } = await stat(outPath);
    generated.push({
      file: variant.file,
      source: variant.source,
      width: outMeta.width,
      height: outMeta.height,
      bytes: size,
    });
    console.log(
      `${variant.file}: ${outMeta.width}x${outMeta.height} ${(size / 1024).toFixed(1)} KB (from ${variant.source})`,
    );
  }
  return generated;
}

const isMain =
  process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href;

if (isMain) {
  const usage = 'Usage: node scripts/responsive-variants.mjs [--dir <landing-dir>]';
  let dir = DEFAULT_OUT_DIR;
  const argv = process.argv.slice(2);
  for (let i = 0; i < argv.length; i++) {
    if (argv[i] === '--dir' && argv[i + 1]) {
      dir = argv[++i];
    } else if (argv[i] === '--help' || argv[i] === '-h') {
      console.log(usage);
      process.exit(0);
    } else {
      console.error(`${usage}\nUnknown argument: ${argv[i]}`);
      process.exit(1);
    }
  }
  generateResponsiveVariants({ outDir: path.resolve(dir) }).catch((err) => {
    console.error(`responsive-variants failed: ${err.message}`);
    process.exit(1);
  });
}
