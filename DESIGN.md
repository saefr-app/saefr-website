---
name: Saefr Photos
description: A photo-archive homepage and documentation for a private self-hosted photo library.
colors:
  canvas: "#fff"
  surface: "#f5f7fb"
  elevated: "#fff"
  footer: "#f8fafc"
  ink: "#0f172a"
  muted: "#475569"
  line: "#e2e8f0"
  accent: "#2563eb"
  accent-hover: "#1d4ed8"
  on-accent: "#fff"
  accent-ink: "#1d4ed8"
  accent-soft: "#eff6ff"
  highlight: "#eef4ff"
  highlight-line: "#bfdbfe"
  focus: "#2563eb"
  canvas-dark: "#0a0a0b"
  surface-dark: "#111113"
  elevated-dark: "#161618"
  footer-dark: "#0e0e10"
  ink-dark: "#f5f5f7"
  muted-dark: "#a1a1aa"
  line-dark: "#26262a"
  accent-dark: "#3b82f6"
  accent-hover-dark: "#60a5fa"
  on-accent-dark: "#0a0a0b"
  accent-ink-dark: "#75aaff"
  accent-soft-dark: "#172238"
  highlight-dark: "#161618"
  highlight-line-dark: "#2a416a"
  focus-dark: "#75aaff"
  docs-sidebar-dark: "#141416"
  archive-board: "#e5edff"
  archive-board-line: "#c5d7fa"
  archive-print: "#fff"
  archive-print-ink: "#16356a"
  archive-board-dark: "#181c26"
  archive-board-line-dark: "#2b3851"
  archive-print-dark: "#282b31"
  archive-print-ink-dark: "#d9e6ff"
  privacy-cobalt: "#1645c5"
  privacy-copy: "#ebf1ff"
  privacy-caption: "#e2ebff"
typography:
  display:
    fontFamily: "'Inter Variable', system-ui, sans-serif"
    fontSize: "clamp(3rem, 6vw, 5.6rem)"
    fontWeight: 740
    lineHeight: 1.1
    letterSpacing: "-.04em"
  headline:
    fontFamily: "'Inter Variable', system-ui, sans-serif"
    fontSize: "clamp(2.2rem, 4.6vw, 3.6rem)"
    fontWeight: 720
    lineHeight: 1.1
    letterSpacing: "-.04em"
  archive-display:
    fontFamily: "'Inter Variable', system-ui, sans-serif"
    fontSize: "clamp(3.25rem, 5.1vw, 5.15rem)"
    fontWeight: 740
    lineHeight: 1.02
    letterSpacing: "-.04em"
  privacy-display:
    fontFamily: "'Inter Variable', system-ui, sans-serif"
    fontSize: "clamp(2.4rem, 4.8vw, 4.55rem)"
    fontWeight: 680
    lineHeight: 1.1
    letterSpacing: "-.04em"
  title:
    fontFamily: "'Inter Variable', system-ui, sans-serif"
    fontSize: "1.2rem"
    fontWeight: 680
    lineHeight: 1.1
    letterSpacing: "-.04em"
  body:
    fontFamily: "'Inter Variable', system-ui, sans-serif"
    fontSize: "1rem"
    lineHeight: 1.6
  action:
    fontFamily: "'Inter Variable', system-ui, sans-serif"
    fontSize: ".93rem"
    fontWeight: 650
    lineHeight: 1.6
  release:
    fontFamily: "'Inter Variable', system-ui, sans-serif"
    fontSize: ".78rem"
    fontWeight: 650
    lineHeight: 1.45
  mono:
    fontFamily: "'JetBrains Mono Variable', ui-monospace, monospace"
rounded:
  action: ".7rem"
  icon-control: ".65rem"
  card: ".85rem"
  screenshot: "1rem"
  print: ".7rem"
  archive-board: "clamp(1.2rem, 4vw, 2.5rem)"
  privacy-feature: "clamp(1.15rem, 3.6vw, 2rem)"
  detail: ".32rem"
  pill: "99px"
spacing:
  gutter: "1.5rem"
  gutter-compact: "1rem"
  section: "clamp(4.3rem, 8vw, 7.5rem)"
  action-gap: ".75rem"
components:
  button-primary:
    backgroundColor: "{colors.accent}"
    textColor: "{colors.on-accent}"
    typography: "{typography.action}"
    rounded: "{rounded.action}"
    padding: ".74rem 1.16rem"
  button-primary-hover:
    backgroundColor: "{colors.accent-hover}"
  button-hero:
    rounded: "{rounded.pill}"
    padding: ".74rem 1.31rem"
  button-secondary:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.canvas}"
    typography: "{typography.action}"
    rounded: "{rounded.action}"
    padding: ".74rem 1.16rem"
  button-secondary-dark:
    backgroundColor: "{colors.elevated-dark}"
    textColor: "{colors.ink-dark}"
  button-icon:
    backgroundColor: "{colors.elevated}"
    textColor: "{colors.ink}"
    rounded: "{rounded.icon-control}"
    size: "2.55rem"
  theme-toggle:
    backgroundColor: "{colors.elevated}"
    textColor: "{colors.ink}"
    rounded: "{rounded.icon-control}"
    size: "2.55rem"
  nav-link:
    textColor: "{colors.muted}"
    padding: ".6rem 0"
  nav-link-current:
    textColor: "{colors.accent-ink}"
  docs-search-field:
    rounded: "8px"
    height: "51.2px"
    padding: "0 56px 0 43.2px"
  release-pill:
    backgroundColor: "{colors.accent-soft}"
    textColor: "{colors.accent-ink}"
    typography: "{typography.release}"
    rounded: "{rounded.pill}"
    padding: ".28rem .65rem"
  product-preview:
    backgroundColor: "{colors.elevated}"
    rounded: "{rounded.screenshot}"
  archive-board:
    backgroundColor: "{colors.archive-board}"
    textColor: "{colors.archive-print-ink}"
    rounded: "{rounded.archive-board}"
  privacy-feature:
    backgroundColor: "{colors.privacy-cobalt}"
    textColor: "{colors.on-accent}"
    typography: "{typography.privacy-display}"
    rounded: "{rounded.privacy-feature}"
    padding: "clamp(1.4rem, 4.7vw, 4.8rem)"
  planned-card:
    backgroundColor: "{colors.elevated}"
    rounded: "{rounded.card}"
    padding: "1.2rem"
  download-primary:
    backgroundColor: "{colors.highlight}"
    rounded: "{rounded.card}"
    padding: "1.25rem"
---

# Design System: Saefr Photos

## Overview

**Creative North Star: "Photos at home"**

Saefr Photos uses neutral surfaces and cobalt accents to introduce a self-hosted photo library. The homepage opens with a short headline alongside an asymmetrical board of overlapping sample photos. A cobalt privacy and storage panel leads into planned features and Linux setup.

Marketing and documentation share the Saefr identity, fonts, palette, and theme button. Starlight provides guide search, side navigation, and a table of contents.

**Key Characteristics:**

- White and neutral grey surfaces in light mode, with near-black and charcoal surfaces in dark mode.
- Blue primary actions, selected states, links, and focus outlines.
- An asymmetrical photo board alongside the opening message.
- One cobalt privacy and storage panel with a labeled account preview.
- Starlight navigation and search for product documentation.

## Colors

### Primary

- **Accent** fills setup actions and selected interface details. **On Accent** maintains legibility on the fill in each theme. **Accent Hover** provides the hover fill.
- **Accent Ink** carries links, emphasized display text, and selected labels. **Accent Soft** backs blue release pills, selected preview navigation, and download icons.
- **Highlight** and **Highlight Line** mark the primary Linux download card.
- **Privacy Cobalt** fills the privacy feature in both themes. White headings and light blue copy and captions retain contrast on that surface.
- **Archive Board** and **Archive Board Line** form the board and decorative curves. **Archive Print** frames the photos, and **Archive Print Ink** carries the labels. Each has a dark-theme value.

### Neutral

- **Canvas** grounds the page. **Surface** marks alternate bands and preview chrome. **Elevated** fills cards, screenshot frames, and the documentation header. **Footer** sets off the footer.
- **Ink** draws titles and labels. **Muted** carries supporting copy and idle navigation. **Line** outlines cards, controls, and product frames.

**The Accent Rule.** Use blue for actions, selection, links, and brief emphasis. Reserve full-strength cobalt for the privacy feature.

## Typography

Inter Variable carries display, body, navigation, and controls, with a system sans-serif fallback. JetBrains Mono Variable carries documentation code and technical file metadata in product previews.

- **Display** is fluid and tightly tracked. The homepage sets the archive headline in two short lines (3.25–5.15rem, 740 weight, 1.02 line height), with Accent Ink on the second line.
- **Headline and title** range from the privacy feature’s display-sized heading (2.4–4.55rem) and shared section headings (2.2–3.6rem) to compact card headings (1.2rem).
- **Body** uses 1rem Inter at 1.6 line height. Hero and feature paragraphs use constrained widths for scanning.
- **Action and release labels** use semibold Inter (.93rem and .78rem respectively).

## Layout

Marketing uses a 74rem wrapper. The archive hero gives more width to the photo board than to its text. The cobalt privacy feature pairs copy with a framed account preview. The planned feature grid and Download options follow. Starlight article content caps at 48rem.

- At **900px and below**, the archive headline and columns tighten.
- At **800px and below**, marketing gutters tighten to 1rem, the mobile drawer replaces desktop links, and the footer uses two columns.
- At **740px and below**, the planned grid uses two columns.
- At **650px and below**, the hero and privacy feature stack. The board’s “On your own server” label is hidden.
- At **510px and below**, the account preview’s fallback sidebar uses icons, and the download cards and roadmap rows use one column.

## Elevation & Depth

The archive layers sample photos with softly shadowed print frames. Captured gallery images and standalone product frames use the shared preview shadow. The sticky header uses a solid canvas background and bottom rule.

**The Preview Depth Rule.** Use soft shadows for overlapping prints and standalone product frames. Use surface color and thin rules for supporting cards.

## Shapes

Use gentle rounding for shared buttons (.7rem) and icon controls (.65rem). The archive hero uses pill actions and slightly rotated print frames. Larger corner radii group the archive board and cobalt privacy feature. Product preview frames clip chrome and imagery, with smaller corners on inner controls. Release and planned status labels use pill shapes.

## Components

### Actions and navigation

The primary button uses the blue fill with theme-specific text. The secondary button uses a dark fill on light pages and a quiet, outlined surface in dark mode. Shared controls use visible keyboard outlines. The sticky marketing header centers its desktop links between the logo and right-hand controls. A bordered icon button opens the mobile navigation drawer.

### Theme button and docs search

The shared theme button uses a moon in light mode and a sun in dark mode. It announces the next action in its accessible label and title. The first visit follows the system preference, and an explicit choice persists across marketing and docs. Starlight retains its native search, sidebar, and table of contents with the shared fonts and palette.

### Archive board and product previews

The homepage’s archive board uses a large, slightly rotated family photo and two smaller overlapping prints, with a library label over a soft blue or charcoal panel. When a matching gallery screenshot is available, the screenshot occupies the hero image slot.

The hero and account panel have individual light and dark screenshot slots under `public/screenshots`, defined in `src/data/screenshots.ts`. Missing captures use the labeled archive board or a CSS-built product preview in that theme. The captions identify illustrative previews and sample photos. The feature preview’s chrome keeps its illustrative label visible and truncates a long title with an ellipsis. The controls inside a fallback preview are decorative.

**The Capture Rule.** Label illustrative previews and distinguish them from authentic screenshots.

### Privacy and storage

The cobalt feature panel uses a prominent heading, an account preview, and a link to the security guide.

### Release, planned features, and Download

The blue release pill shows the current version. Planned features pair a blue icon with a neutral “Planned” pill. The Download group highlights the Linux Quickstart and offers direct links to source code and the documentation.

## Do's and Don'ts

### Do

- **Do** pair the privacy preview with a short explanation and a documentation link.
- **Do** use Starlight search and link Help topics directly to the relevant guides.
- **Do** keep the current photo-only Alpha distinct from planned features.
- **Do** keep the shared theme button and keyboard focus visible in both themes.

### Don't

- **Don't** present a CSS-built example or its sample photos as a product screenshot.
- **Don't** style planned features as available downloads.
