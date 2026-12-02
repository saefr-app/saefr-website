---
name: Saefr Photos
description: Product-focused marketing and documentation for a private self-hosted photo library.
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
  feature-title:
    fontFamily: "'Inter Variable', system-ui, sans-serif"
    fontSize: "clamp(1.95rem, 3.7vw, 3.1rem)"
    fontWeight: 680
    lineHeight: 1.08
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
  detail: ".32rem"
  pill: "99px"
spacing:
  gutter: "1.5rem"
  gutter-compact: "1rem"
  section: "clamp(4.3rem, 8vw, 7.5rem)"
  feature-band: "clamp(3.3rem, 7vw, 6.2rem)"
  action-gap: ".75rem"
  feature-gap: "clamp(2.25rem, 7vw, 6.5rem)"
components:
  button-primary:
    backgroundColor: "{colors.accent}"
    textColor: "{colors.on-accent}"
    typography: "{typography.action}"
    rounded: "{rounded.action}"
    padding: ".74rem 1.16rem"
  button-primary-hover:
    backgroundColor: "{colors.accent-hover}"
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

**Creative North Star: "Product-first photo library"**

Saefr Photos uses white and light grey surfaces, blue actions, and spacious typography to introduce the self-hosted photo library. A centered hero leads into a wide product preview. Alternating preview and copy bands show the gallery, upload queue, recovery, and account management.

Marketing and documentation share colors, fonts, and a theme button. Marketing uses large, fluid headings and framed product imagery. Documentation keeps Starlight’s reading layout and navigation.

**Key Characteristics:**

- White and neutral grey surfaces in light mode, with near-black and charcoal surfaces in dark mode.
- Blue primary actions, selected states, links, and focus outlines.
- Framed product previews with a caption and light and dark screenshot slots.
- Alternating feature bands, a planned feature grid, and a dedicated Download section.

## Colors

### Primary

- **Accent** fills setup actions and selected interface details. **On Accent** maintains legibility on the fill in each theme. **Accent Hover** provides the hover fill.
- **Accent Ink** carries links, emphasized display text, and selected labels. **Accent Soft** backs blue release pills, selected preview navigation, and download icons.
- **Highlight** and **Highlight Line** mark the primary Linux download card.

### Neutral

- **Canvas** grounds the page. **Surface** marks alternate bands and preview chrome. **Elevated** fills cards, screenshot frames, and the documentation header. **Footer** sets off the footer.
- **Ink** draws titles and labels. **Muted** carries supporting copy and idle navigation. **Line** outlines cards, controls, and product frames.

**The Accent Rule.** Use blue for primary actions, selection, links, and brief emphasis. Keep broad backgrounds neutral apart from the hero glow and download highlight.

## Typography

Inter Variable carries display, body, navigation, and controls, with a system sans-serif fallback. JetBrains Mono Variable carries documentation code and technical file metadata in product previews.

- **Display** is fluid and tightly tracked (3–5.6rem, 740 weight, 1.1 line height). The homepage uses Accent Ink for the second phrase in its headline.
- **Headline and title** range from fluid section and feature headings (2.2–3.6rem and 1.95–3.1rem respectively) to compact card headings (1.2rem).
- **Body** uses 1rem Inter at 1.6 line height. Hero and feature paragraphs use constrained widths for scanning.
- **Action and release labels** use semibold Inter (.93rem and .78rem respectively).

## Layout

The marketing wrapper caps at 74rem. The centered hero pairs two adjacent actions with a preview capped at 66rem. Feature bands alternate the order of product previews and short text on wide screens. The planned feature grid uses three equal columns, and the download group caps at 53rem, with the highlighted Linux option above two related cards. Starlight article content caps at 48rem.

- At **900px and below**, the hero fallback preview adjusts its crop and sidebar proportion.
- At **800px and below**, marketing gutters tighten to 1rem, the mobile drawer replaces desktop links, and the footer uses two columns.
- At **740px and below**, feature bands stack with copy first, the planned grid uses two columns, and the inset phone preview is hidden.
- At **510px and below**, the emphasized headline phrase wraps to its own line, the preview sidebar becomes icon-only, and the download cards and roadmap rows use one column.

## Elevation & Depth

Product frames have a hairline outline and a soft shadow tuned for each theme. The hero places a low-opacity blue radial glow behind the showcase. The fallback phone preview has a slightly stronger shadow where it overlaps the desktop frame. Cards and alternate sections use tonal fills and thin borders. The sticky header uses a solid canvas background and bottom rule.

**The Preview Depth Rule.** Use a soft shadow on product frames. Use surface color and thin rules for supporting cards and section boundaries.

## Shapes

Use gentle rounding for buttons (.7rem), icon controls (.65rem), and cards (.85rem). Product frames use a larger clipped radius (1rem), with small corners on inner preview controls (.32rem). Release and planned status labels use pill shapes.

## Components

### Actions and navigation

The primary button uses the blue fill with theme-specific text. The secondary button uses a dark fill on light pages and a quiet, outlined surface in dark mode. Shared controls use visible keyboard outlines. The sticky marketing header centers its desktop links between the logo and right-hand controls. A bordered icon button opens the mobile navigation drawer.

### Theme button and docs search

The shared theme button uses a moon in light mode and a sun in dark mode. It announces the next action in its accessible label and title. The first visit follows the system preference, and an explicit choice persists across marketing and docs. Starlight retains its native search, sidebar, and table of contents with the shared fonts and palette.

### Screenshot slots and fallback previews

The product preview provides separate light and dark screenshot slots for the hero gallery, full-resolution viewer, upload queue, Trash, and account administration. The build reads them from `public/screenshots` using `src/data/screenshots.ts`. Each supplied capture appears only in its matching theme. A missing slot uses the corresponding CSS-built example in that theme and labels it as an illustrative product preview. Examples that include sample photos say so in the caption. The example’s controls are decorative.

The fallback shell includes a clipped browser frame with a chrome bar, navigation, and a content region. Feature fallbacks use a 16:10 viewport. The hero fallback uses a wider gallery and adds an inset phone preview on wider screens.

**The Capture Rule.** Label illustrative previews and distinguish them from authentic screenshots.

### Release, planned features, and Download

The blue release pill pairs open-source status with the release version. Planned features use bordered cards with a blue icon and a neutral “Planned” pill. The Download group highlights the Linux Quickstart across both desktop columns. Source and documentation options appear beneath it as supporting cards.

## Do's and Don'ts

### Do

- **Do** pair each feature illustration with a short title, description, and destination link.
- **Do** keep the current photo-only Alpha distinct from planned features.
- **Do** keep the shared theme button and keyboard focus visible in both themes.

### Don't

- **Don't** present a CSS-built example or its sample photos as a product screenshot.
- **Don't** style planned features as available downloads.
