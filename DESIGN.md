---
name: Saefr Photos
description: A photo-archive homepage and Help Center for a private self-hosted photo library.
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
  gallery-cobalt: "#1645c5"
  gallery-copy: "#ebf1ff"
  gallery-caption: "#e2ebff"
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
    fontSize: "clamp(3.25rem, 5.6vw, 5.65rem)"
    fontWeight: 740
    lineHeight: 1.02
    letterSpacing: "-.04em"
  gallery-display:
    fontFamily: "'Inter Variable', system-ui, sans-serif"
    fontSize: "clamp(2.4rem, 4.8vw, 4.55rem)"
    fontWeight: 680
    lineHeight: 1.1
    letterSpacing: "-.04em"
  feature-title:
    fontFamily: "'Inter Variable', system-ui, sans-serif"
    fontSize: "clamp(1.44rem, 2.15vw, 2rem)"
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
  guide-display:
    fontFamily: "'Inter Variable', system-ui, sans-serif"
    fontSize: "clamp(2.05rem, 4vw, 3.25rem)"
    fontWeight: 720
    lineHeight: 1.1
    letterSpacing: "-.04em"
rounded:
  action: ".7rem"
  icon-control: ".65rem"
  card: ".85rem"
  screenshot: "1rem"
  panel: "1.15rem"
  print: ".7rem"
  help-topic: ".78rem"
  archive-board: "clamp(1.2rem, 4vw, 2.5rem)"
  gallery-feature: "clamp(1.15rem, 3.6vw, 2rem)"
  detail: ".32rem"
  pill: "99px"
spacing:
  gutter: "1.5rem"
  gutter-compact: "1rem"
  section: "clamp(4.3rem, 8vw, 7.5rem)"
  action-gap: ".75rem"
  workflow-gap: "1rem"
  help-topic-gap: ".7rem"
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
  gallery-feature:
    backgroundColor: "{colors.gallery-cobalt}"
    textColor: "{colors.on-accent}"
    typography: "{typography.gallery-display}"
    rounded: "{rounded.gallery-feature}"
    padding: "clamp(1.4rem, 4.7vw, 4.8rem)"
  workflow-card:
    backgroundColor: "{colors.elevated}"
    rounded: "{rounded.panel}"
    padding: "clamp(1.15rem, 2.45vw, 2rem)"
  help-intro:
    backgroundColor: "{colors.surface}"
    rounded: "{rounded.panel}"
    padding: "clamp(1rem, 3.3vw, 2rem)"
  help-search:
    backgroundColor: "{colors.accent}"
    textColor: "{colors.on-accent}"
    rounded: ".62rem"
    padding: ".55rem .75rem"
  help-topic:
    backgroundColor: "{colors.elevated}"
    textColor: "{colors.ink}"
    rounded: "{rounded.help-topic}"
    padding: "1rem"
  guide-masthead:
    backgroundColor: "{colors.surface}"
    rounded: "1.1rem"
    padding: "clamp(1.1rem, 3.5vw, 2.1rem)"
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

Saefr Photos uses neutral surfaces and cobalt accents to introduce a self-hosted photo library. The homepage opens with a short two-line headline beside an asymmetrical board of overlapping sample photos. A full-width cobalt gallery feature leads into a group of upload, recovery, and account panels.

Marketing and documentation share the Saefr identity, fonts, palette, and theme button. The Help Center keeps Starlight’s reading layout and pairs native guide search with illustrated topic links and common questions. Guide mastheads connect each article back to the Help Center and summarize the guide’s purpose.

**Key Characteristics:**

- White and neutral grey surfaces in light mode, with near-black and charcoal surfaces in dark mode.
- Blue primary actions, selected states, links, and focus outlines.
- An asymmetrical photo board alongside the opening message.
- A cobalt gallery feature and grouped workflow panels with labeled product previews.
- Starlight guide search, linked Help Center topics, and native FAQ disclosures.
- Guide mastheads, a compact sidebar, and restrained treatments for code, tables, and pagination.

## Colors

### Primary

- **Accent** fills setup actions and selected interface details. **On Accent** maintains legibility on the fill in each theme. **Accent Hover** provides the hover fill.
- **Accent Ink** carries links, emphasized display text, and selected labels. **Accent Soft** backs blue release pills, selected preview navigation, and download icons.
- **Highlight** and **Highlight Line** mark the upload panel and primary Linux download card.
- **Gallery Cobalt** fills the gallery feature in both themes. White headings and light blue copy and captions retain contrast on that surface.
- **Archive Board** and **Archive Board Line** form the board and decorative curves. **Archive Print** frames the photos, and **Archive Print Ink** carries the labels. Each has a dark-theme value.

### Neutral

- **Canvas** grounds the page. **Surface** marks alternate bands and preview chrome. **Elevated** fills cards, screenshot frames, and the documentation header. **Footer** sets off the footer.
- **Ink** draws titles and labels. **Muted** carries supporting copy and idle navigation. **Line** outlines cards, controls, and product frames.

**The Accent Rule.** Use blue for actions, selection, links, and brief emphasis. Reserve full-strength cobalt for the gallery feature.

## Typography

Inter Variable carries display, body, navigation, and controls, with a system sans-serif fallback. JetBrains Mono Variable carries documentation code and technical file metadata in product previews.

- **Display** is fluid and tightly tracked. The homepage sets the archive headline in two short lines (3.25–5.65rem, 740 weight, 1.02 line height), with Accent Ink on the second line.
- **Headline and title** range from the gallery feature’s display-sized heading (2.4–4.55rem) and shared section headings (2.2–3.6rem) to workflow panel headings (1.44–2rem) and compact card headings (1.2rem).
- **Body** uses 1rem Inter at 1.6 line height. Hero and feature paragraphs use constrained widths for scanning.
- **Action and release labels** use semibold Inter (.93rem and .78rem respectively).
- **Guide masthead** titles use 720 weight and scale from 2.05rem to 3.25rem. The summary uses a muted, narrower measure (49ch).

## Layout

Marketing uses a 74rem wrapper. The archive hero gives more width to the photo board than to its text. The cobalt gallery feature pairs copy with a framed viewer, and three workflow panels sit beneath it. The planned feature grid and Download options follow. Starlight article content caps at 48rem, with Help Center search above a two-column grid of topic links and a stacked FAQ.

- At **900px and below**, the archive headline and columns tighten. Workflow cards use two columns, with the account panel spanning the row.
- At **800px and below**, marketing gutters tighten to 1rem, the mobile drawer replaces desktop links, and the footer uses two columns.
- At **740px and below**, the planned grid uses two columns.
- At **650px and below**, the hero, gallery feature, and workflow panels stack. The board’s “On your own server” label is hidden.
- At **580px and below**, the Help Center introduction stacks. At **420px and below**, topic links use a single column.
- At **510px and below**, the gallery viewer’s fallback sidebar uses icons, and the download cards and roadmap rows use one column.

## Elevation & Depth

The archive and Help Center both layer sample photos with softly shadowed print frames. Captured gallery images and standalone product frames use the shared preview shadow. Workflow previews use small, outlined frames that sit flat inside their panels. The sticky header uses a solid canvas background and bottom rule.

**The Preview Depth Rule.** Use soft shadows for overlapping prints and standalone product frames. Use surface color and thin rules for grouped workflow previews and supporting cards.

## Shapes

Use gentle rounding for shared buttons (.7rem) and icon controls (.65rem). The archive hero uses pill actions and slightly rotated print frames. Larger corner radii group the archive board, cobalt gallery feature, workflow panels, and Help Center introduction. Product preview frames clip chrome and imagery, with smaller corners on inner controls. Release and planned status labels use pill shapes.

## Components

### Actions and navigation

The primary button uses the blue fill with theme-specific text. The secondary button uses a dark fill on light pages and a quiet, outlined surface in dark mode. Shared controls use visible keyboard outlines. The sticky marketing header centers its desktop links between the logo and right-hand controls. A bordered icon button opens the mobile navigation drawer.

### Theme button and docs search

The shared theme button uses a moon in light mode and a sun in dark mode. It announces the next action in its accessible label and title. The first visit follows the system preference, and an explicit choice persists across marketing and docs. Starlight retains its native search, sidebar, and table of contents with the shared fonts and palette.

### Archive board and product previews

The homepage’s archive board uses a large, slightly rotated family photo and two smaller overlapping prints, with a library label over a soft blue or charcoal panel. When a matching gallery screenshot is available, the screenshot occupies the hero image slot.

The hero, full-resolution viewer, upload queue, Trash, and account panels have individual light and dark screenshot slots under `public/screenshots`, defined in `src/data/screenshots.ts`. Missing captures use the labeled archive board or a CSS-built product preview in that theme. The captions identify illustrative previews and sample photos. The feature preview’s chrome keeps its illustrative label visible and truncates a long title with an ellipsis. The controls inside a fallback preview are decorative.

**The Capture Rule.** Label illustrative previews and distinguish them from authentic screenshots.

### Gallery feature and workflow panels

The cobalt gallery feature pairs a short heading, underlined link, and framed full-resolution preview. Below it, the upload, recovery, and account panels group matching text, a link, and a compact product frame. The compact frames omit the fallback navigation sidebar and align with the base of their panels.

### Help Center

The introductory panel pairs a guide search button with a decorative photo folder. The button opens Starlight’s native search and regains focus when it closes. Four linked topic cards surface setup, storage safety, privacy, and troubleshooting. Common questions use native expandable disclosures with links to relevant guides, followed by a GitHub Issues link.

### Guide mastheads and reading surfaces

Guides use a soft, outlined masthead with a Help Center breadcrumb, the native Starlight page title, and an optional summary from the page description. The Help Center keeps its own page title. Sidebar groups use compact spacing, and the selected guide uses Accent Soft. Tables have thin borders and shaded, left-aligned headers. Terminal code frames add vertical breathing room and align their header with the code inset. Caution asides use a neutral fill with a blue border and title. Previous and next links use softly rounded surface cards and pick up the accent on hover.

### Release, planned features, and Download

The blue release pill shows the current version. Planned features pair a blue icon with a neutral “Planned” pill. The Download group highlights the Linux Quickstart and offers direct links to source code and the Help Center.

## Do's and Don'ts

### Do

- **Do** pair each workflow illustration with a short title, description, and destination link.
- **Do** use Starlight search and link Help topics directly to the relevant guides.
- **Do** keep the current photo-only Alpha distinct from planned features.
- **Do** keep the shared theme button and keyboard focus visible in both themes.

### Don't

- **Don't** present a CSS-built example or its sample photos as a product screenshot.
- **Don't** style planned features as available downloads.
