---
name: Saefr Photos
description: A warm, tactile marketing site and Fumadocs documentation for a private self-hosted photo library.
colors:
  canvas: "#f7f7f4"
  surface: "#efefe9"
  elevated: "#ffffff"
  ink: "#141412"
  muted: "#66665f"
  line: "#deded6"
  line-strong: "#b7b7ac"
  accent: "#055ab0"
  accent-ink: "#044a92"
  accent-soft: "#e7eff7"
  on-accent: "#ffffff"
  focus: "#055ab0"
  canvas-dark: "#0c0d0e"
  surface-dark: "#141618"
  elevated-dark: "#191b1d"
  ink-dark: "#f1f1ec"
  muted-dark: "#a2a29a"
  line-dark: "#2a2c2e"
  accent-dark: "#7dadfb"
  accent-ink-dark: "#a5c8ff"
  accent-soft-dark: "#132131"
  on-accent-dark: "#08111d"
  sky-top: "#0073fe"
  sky-mid: "#0a97ff"
  sky-bottom: "#3bbdfb"
  grass-top: "#93f414"
  grass-mid: "#66dc13"
  grass-bottom: "#2eb143"
---

# Design

Saefr Photos should feel like a well-kept archive: warm paper, soft clay objects,
precise type, and one confident blue. The homepage is the reference for every
marketing page; the docs keep Fumadocs' calmer Spacious surface, tinted with the
same blue.

## Tokens

The web design system is `apps/web/src/styles/photos-landing.css`. It owns the
reset, font faces, light and dark tokens, header, buttons, hero track, compare
section, lanyard CTA, sky/grass footer, and reduced-motion rules. Subpage styles
live in `apps/web/src/styles/marketing.css` and may only compose those tokens.

The docs app uses Fumadocs' neutral theme in `apps/docs/src/styles/global.css`,
with Saefr blue as `--color-fd-primary` in `brand.css`, Inter for text and
JetBrains Mono for code. Both apps persist the theme under the `starlight-theme`
key (Fumadocs is configured with that `storageKey`) so the choice carries across
subdomains.

## Type

- Display: Figtree Variable, weight 700, tight tracking (`-0.03em` to `-0.04em`).
- Body: Zen Maru Gothic, 400/500/700, line-height 1.6.
- Eyebrows: 0.72rem, uppercase, `0.17em` to `0.2em` tracking, muted ink.
- Docs: Inter Variable for prose, JetBrains Mono for code.

Headlines are short and declarative. Use sentence case, not title case. Keep
marketing copy to two lines where possible and avoid exclamation marks.

## Layout

- Fixed header with a transparent resting state and a blurred `is-scrolled`
  state after 14px of scroll. Brand sits left, the Roadmap/Docs/GitHub nav is
  centred, and the theme toggle is the only right-hand control; below 560px the
  nav drops to a second, centred row.
- The roadmap page uses a centred hero and a dated vertical timeline: date pills
  and nodes sit on a rail to the left of each card, with the current release
  accent-filled and future phases outlined. On mobile the rail hugs the left
  edge and the date pill floats above its card.
- `.wrap` is `min(100% - 2.5rem, 76rem)`. The header inner width is 78rem.
- The homepage hero is a tall scroll track. Its copy eases upward while the
  pinned device rig advances, then the compare section takes over.
- The compare section is a two-panel split with a thin centre rule. On mobile it
  stacks vertically.
- The CTA hangs two interactive ID badges built with React Bits' Lanyard
  component (canvas/WebGL strap physics): drag or throw to swing, click to flip.
  Both badges share one compact, full-bleed stage (100% width, a shorter
  viewport-relative height, no fixed card dimensions), so a badge can be dragged
  across the whole width of the screen and stays above the sky. Each card hangs
  from a single anchor on two dark-grey straps that split into a V and pass
  through two eyelets; the same label is printed on both faces so a flip still
  reads. They sit above a full-bleed blue sky, a white house-cloud landmark, and
  a green grass card holding the footer links, with compact vertical padding.
- Subpages use the same header and footer, with a `page-main` wrapper and
  `page-hero` top padding to clear the fixed header.

## Shape and depth

- Pills for actions, release badges, and phase labels.
- Cards use 1.15rem to 1.5rem radii, a 1px hairline, and `--shadow-soft`.
- The clay cloud, lens, monitor, and drive are soft 3D objects with broad,
  low-opacity shadows. Do not flatten them into icons.
- Preview windows use a small chrome bar, muted dots, and a compact body. They
  illustrate behaviour; they are not screenshots.

## Motion

Motion lives in `apps/web/src/lib/landing-motion.ts` and must match the approved
prototype timings exactly (12.51s story loop; 8.6s compare cycle on desktop,
5.0s/5.6s stacked on mobile). The story only advances while the hero is visible
and past the reveal threshold. The compare lock is driven by real geometric
overlap between the lens aperture and the vault plane.

The footer badges run their own canvas physics simulation (gravity, damping and
breeze). They share one full-bleed stage - full viewport width but a
viewport-relative height, with no fixed card dimension - so the cards scale
without a hard-coded size and the camera re-frames them on every resize. The
canvases are `pointer-events: none`; each badge listens on `window` and raycasts
only its own card, so either badge can be grabbed anywhere on the stage. The
scene keeps every card inside the stage (`fit` plus drag/throw limits) by
clamping the card's centre from its rotated, perspective-projected corners, so
it can reach the screen edge without being clipped into a sheared shape. They
load lazily when the CTA approaches the viewport; reduced motion, unsupported
WebGL and the lazy-load gap fall back to the static SVG badge.

Under `prefers-reduced-motion` the page renders a static, fully populated state:
all photos in place, HUD complete, no looping animation. The returned cleanup
from `initLandingMotion()` removes every listener, observer, and pending frame.

## Voice

Warm, plain, and precise. Say "your photos", "your devices", "your library".
Explain storage safety concretely. Avoid growth-hack language and cloud
euphemisms. Never imply the Alpha is production-ready.

## Do

- Reuse the landing tokens, `.wrap`, `.button`, `.eyebrow`, header, and footer.
- Keep the paper canvas and the single blue accent.
- Keep the CTA lanyard badges interactive, with the static fallback intact.
- Label illustrative previews and keep Alpha limits visible.
- Test light, dark, mobile, and reduced-motion states before shipping.
- Keep focus rings, the skip link, and theme labels accessible.

## Don't

- Don't introduce a second accent hue on the marketing site.
- Don't import the old Astro marketing styles or revive deleted components.
- Don't approximate the prototype motion; port the real timings.
- Don't present planned features as available.
- Don't deploy from this repository.
