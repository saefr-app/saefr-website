import { Fragment, useEffect, useState } from 'react';
import { DEMO_URL, DOCS } from '../../data/links';
import heroCaptures from '../../data/hero-captures.json';
import { ExternalLink } from '../ui/Icons';

/**
 * Real-UI captures (scripts/capture-hero.mjs) sit inside the preserved
 * device frames. Tile rects in the JSON are % of each screenshot; map them
 * onto the frame via the measured screen rect (% of the frame image).
 * Light/dark captures share tile geometry, so the dark set drives overlays.
 */
type CaptureDevice = 'laptop' | 'phone';
type CaptureTile = (typeof heroCaptures.captures.laptopDark.tiles)[number];

const screenStyle = (device: CaptureDevice) => {
  const r = heroCaptures.screenRects[device];
  return { left: `${r.left}%`, top: `${r.top}%`, width: `${r.width}%`, height: `${r.height}%` };
};

const tileStyle = (device: CaptureDevice, tile: CaptureTile) => {
  const r = heroCaptures.screenRects[device];
  return {
    left: `${r.left + (tile.x / 100) * r.width}%`,
    top: `${r.top + (tile.y / 100) * r.height}%`,
    width: `${(tile.width / 100) * r.width}%`,
    height: `${(tile.height / 100) * r.height}%`,
    // Match the gallery tiles' --radius-sm (4px): 4px on a ~154px laptop
    // tile / ~119px phone tile in the captures.
    borderRadius: device === 'laptop' ? '2.6%' : '3.4%',
  };
};

/**
 * The 3 real demo photos the backup story animates, plus the next 3
 * existing group photos. Laptop captures hide all 6 tiles; travellers/HUD/
 * slots reveal the incoming crops on arrival, looked up by asset id so
 * slot i always shows hero-tile-(i+1). The existing photos start arranged
 * in the first row exactly where tiles 4-6 already sit in a library that
 * lacks 1-3, then reflow right/down as each incoming photo lands
 * (landing-motion sets their positions from the filled count).
 */
const heroTiles = heroCaptures.heroTiles;
const existingTiles = heroCaptures.existingTiles;
const tilesFor = (device: 'laptopDark' | 'phoneDark', list: typeof heroTiles) =>
  list.flatMap((h) => {
    const t = heroCaptures.captures[device].tiles.find((x) => x.id === h.assetId);
    return t ? [t] : [];
  });
const laptopTiles = tilesFor('laptopDark', heroTiles);
const phoneTiles = tilesFor('phoneDark', heroTiles);
/* Existing finals include partially-visible tiles beyond the fully-visible
   set, so look them up in groupTileRects (all identified group tiles). */
const existingLaptopTiles = existingTiles.flatMap((h) => {
  const t = heroCaptures.captures.laptopDark.groupTileRects.find((x) => x.id === h.assetId);
  return t ? [t] : [];
});
/* Final positions in gallery order: incoming 1-3, then existing 4..N.
   Existing tile i starts at orderedFinals[i] (front of the grid). */
const orderedLaptopFinals = [...laptopTiles, ...existingLaptopTiles];

type Theme = 'light' | 'dark';

/** The inline boot script in index.html sets data-theme before React mounts,
 *  and chrome.ts flips the same attribute on toggle. Reading it here means a
 *  cold load only requests the active theme's large captures; the observer
 *  swaps in the other variant when the visitor asks for it. */
const readTheme = (): Theme =>
  document.documentElement.dataset.theme === 'light' ? 'light' : 'dark';

function useActiveTheme(): Theme {
  const [theme, setTheme] = useState<Theme>(readTheme);

  useEffect(() => {
    const root = document.documentElement;
    const sync = () => setTheme(readTheme());
    const observer = new MutationObserver(sync);
    observer.observe(root, { attributes: true, attributeFilter: ['data-theme'] });
    sync();
    return () => observer.disconnect();
  }, []);

  return theme;
}

/* Rendered sizes track the CSS device widths: phone clamp(112px, 18vw,
   222px), laptop clamp(170px, 40vw, 570px). Screens are 94.11% / 85.19% of
   their frame's width. Explicit width/height stay on every img so the layout
   never depends on which candidate the browser picks. */
const phoneFrameSrcSet = (theme: Theme) =>
  `/landing/phone-${theme}-280.webp 280w, /landing/phone-${theme}-420.webp 420w, /landing/phone-${theme}.webp 560w`;
const phoneScreenSrcSet = (theme: Theme) =>
  `/landing/hero-phone-${theme}-400.webp 400w, /landing/hero-phone-${theme}.webp 786w`;
const laptopFrameSrcSet = (theme: Theme) =>
  `/landing/laptop-${theme}-480.webp 480w, /landing/laptop-${theme}-800.webp 800w, /landing/laptop-${theme}.webp 1296w`;
const laptopScreenSrcSet = (theme: Theme) =>
  `/landing/hero-laptop-${theme}-768.webp 768w, /landing/hero-laptop-${theme}-1296.webp 1296w, /landing/hero-laptop-${theme}.webp 2208w`;

export default function HeroSection() {
  const theme = useActiveTheme();

  return (
    <section className="hero-track" data-hero-track aria-labelledby="hero-title">
      <div className="hero-stage">
        <div className="hero-copy" data-hero-copy>
          <h1 className="hero-title" id="hero-title">
            Saefr <span className="thin">Photos</span>
          </h1>
          <p className="hero-sub">
            <span>Self-hosted photo gallery, built for privacy.</span>
            <span>Fast, open-source, and completely yours.</span>
          </p>
          <div className="hero-actions">
            <a className="button primary" href={DOCS.quickstart} target="_blank" rel="noreferrer">
              Quick Install
            </a>
            <a className="button ghost" href={DEMO_URL} target="_blank" rel="noreferrer">
              Try Demo
              <ExternalLink />
            </a>
          </div>
        </div>

        <div className="hero-devices" data-devices data-in-view="true">
          <svg className="beam" data-beam aria-hidden="true" focusable="false">
            <path className="beam-path" data-beam-route d="" />
            <path className="beam-path" data-beam-return d="" />
            <g className="glyph-stream" data-glyph-stream="a" data-lane="a" aria-hidden="true" />
            <g className="glyph-stream" data-glyph-stream="b" data-lane="b" aria-hidden="true" />
          </svg>

          <div className="phone" data-phone>
            <div className="device-wrap">
              <img
                className="device-image"
                src={`/landing/phone-${theme}.webp`}
                srcSet={phoneFrameSrcSet(theme)}
                sizes="(max-width: 620px) 112px, (max-width: 1234px) 18vw, 222px"
                width={560}
                height={1146}
                decoding="async"
                alt="Saefr Photos mobile app on an iPhone, showing a photo library"
              />
              <img
                className="device-screen"
                src={`/landing/hero-phone-${theme}.webp`}
                srcSet={phoneScreenSrcSet(theme)}
                sizes="(max-width: 620px) 106px, (max-width: 1234px) 17vw, 209px"
                width={786}
                height={1672}
                style={screenStyle('phone')}
                decoding="async"
                alt="Saefr Photos mobile gallery, showing a grid of real photos"
              />
              <span className="phone-header-patch" aria-hidden="true" />
              <span className="gallery-overlay" aria-hidden="true">
                {phoneTiles.map((tile, i) => (
                  <span
                    key={tile.id}
                    className="tx-source"
                    data-ring={`phone:${i}`}
                    style={tileStyle('phone', tile)}
                  />
                ))}
              </span>
              <span className="backup-control" data-backup aria-hidden="true">
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={1.9}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  focusable="false"
                >
                  <path d="M12 16V4" />
                  <path d="m7.5 8.5 4.5-4.5 4.5 4.5" />
                  <path d="M4.5 15.5v2.2a2.3 2.3 0 0 0 2.3 2.3h10.4a2.3 2.3 0 0 0 2.3-2.3v-2.2" />
                </svg>
                <span data-backup-label>Backup</span>
                <span className="backup-bar" aria-hidden="true" />
              </span>
              <div className="phone-hud" data-phone-hud aria-hidden="true">
                <span className="phone-hud-title">
                  <span className="hud-dot" />
                  <span data-phone-hud-title>Backing up photos</span>
                </span>
                <span className="phone-hud-foot">
                  <span className="phone-hud-track">
                    <span className="phone-hud-fill" data-phone-hud-fill />
                  </span>
                  <span className="phone-hud-count" data-phone-hud-count>
                    0 / 3
                  </span>
                </span>
              </div>
            </div>
          </div>

          <div className="laptop" data-laptop>
            <div className="device-wrap">
              <img
                className="device-image"
                src={`/landing/laptop-${theme}.webp`}
                srcSet={laptopFrameSrcSet(theme)}
                sizes="(max-width: 620px) 170px, (max-width: 1425px) 40vw, 570px"
                width={1296}
                height={877}
                decoding="async"
                alt="Saefr Photos desktop app on a laptop, showing a photo gallery"
              />
              <img
                className="device-screen"
                src={`/landing/hero-laptop-${theme}.webp`}
                srcSet={laptopScreenSrcSet(theme)}
                sizes="(max-width: 620px) 145px, (max-width: 1425px) 34vw, 486px"
                width={2208}
                height={1512}
                style={screenStyle('laptop')}
                decoding="async"
                alt="Saefr Photos desktop gallery on a laptop, showing a grid of real photos"
              />
              <span className="gallery-overlay" aria-hidden="true">
                {laptopTiles.map((tile, i) => {
                  const style = tileStyle('laptop', tile);
                  return (
                    <Fragment key={tile.id}>
                      <span className="gallery-slot" data-slot={i} style={style}>
                        <img src={`/landing/${heroTiles[i].file}`} alt="" draggable="false" />
                      </span>
                      <span className="tx-source" data-ring={`laptop:${i}`} style={style} />
                    </Fragment>
                  );
                })}
                {existingLaptopTiles.map((tile, i) => {
                  const finalStyle = tileStyle('laptop', tile);
                  return (
                    <span
                      key={tile.id}
                      className="gallery-existing"
                      data-existing={i}
                      data-final-left={finalStyle.left}
                      data-final-top={finalStyle.top}
                      style={tileStyle('laptop', orderedLaptopFinals[i])}
                    >
                      <img src={`/landing/${existingTiles[i].file}`} alt="" draggable="false" />
                    </span>
                  );
                })}
              </span>

              {/* End-of-loop card, on the laptop screen only (same rect as
                  the screen capture): motion fades this in once per cycle
                  (black in dark theme, white in light), holds the brand,
                  then fades out and the story restarts. */}
              <div
                className="hero-endcard"
                data-hero-endcard
                style={screenStyle('laptop')}
                aria-hidden="true"
              >
                <span className="hero-endcard-title">
                  Saefr <span className="thin">Photos</span>
                </span>
              </div>

              <div className="laptop-hud" data-laptop-hud data-state="processing" aria-hidden="true">
                <div className="hud-head">
                  <span className="hud-title">
                    <span className="hud-dot" />
                    <span data-hud-status>Extracting EXIF metadata</span>
                  </span>
                </div>
                <div className="hud-queue">
                  {heroTiles.map((item, i) => (
                    <span className="hud-cell" data-hud-cell={i} key={item.file}>
                      <img className="hud-dither" src={`/landing/${item.file}`} alt="" draggable="false" />
                      <img className="hud-colour" src={`/landing/${item.file}`} alt="" draggable="false" />
                    </span>
                  ))}
                </div>
                <div className="hud-foot">
                  <span className="hud-note">On-device processing</span>
                  <span className="hud-meter">
                    <span data-hud-meter />
                  </span>
                  <span className="hud-count" data-hud-count>
                    0 / 3
                  </span>
                </div>
              </div>
            </div>
          </div>

          <svg className="beam-traveller" data-traveller-layer aria-hidden="true" focusable="false">
            <defs>
              <clipPath id="saefr-traveller-clip">
                <rect data-traveller-clip x="-19.71" y="-19.71" width="39.42" height="39.42" rx="4.18" />
              </clipPath>
            </defs>
            {heroTiles.map((item, i) => (
              <g className="traveller-body" data-traveller={i} style={{ display: 'none' }} key={item.file}>
                <rect
                  className="traveller-plate"
                  data-traveller-plate
                  x="-22"
                  y="-22"
                  width="44"
                  height="44"
                  rx="6.82"
                />
                <image
                  data-traveller-photo
                  href={`/landing/${item.file}`}
                  x="-19.71"
                  y="-19.71"
                  width="39.42"
                  height="39.42"
                  preserveAspectRatio="xMidYMid slice"
                  clipPath="url(#saefr-traveller-clip)"
                />
              </g>
            ))}
          </svg>
        </div>
      </div>
    </section>
  );
}
