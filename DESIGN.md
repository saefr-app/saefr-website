---
name: Saefr Photos
description: Cool-slate developer-tool design for a self-hosted photo vault.
colors:
  accent: "#2459d7"
  accent-hover: "#1949bc"
  on-accent: "#fff"
  accent-ink: "#184ab8"
  accent-soft: "#e8efff"
  accent-ink-dark: "#a8c2ff"
  accent-soft-dark: "#22375a"
  amber: "#875209"
  amber-soft: "#fff1d6"
  amber-dark: "#ffcf86"
  amber-soft-dark: "#3d2f20"
  green: "#176448"
  green-dark: "#9be0c5"
  red: "#a53c3a"
  red-soft: "#ffebea"
  red-dark: "#ffabab"
  red-soft-dark: "#482a33"
  canvas: "#f9fafc"
  surface: "#f0f4fa"
  elevated: "#fff"
  ink: "#131e33"
  muted: "#4a596f"
  line: "#dce3ee"
  canvas-dark: "#101724"
  surface-dark: "#172233"
  elevated-dark: "#1b283d"
  ink-dark: "#eff4ff"
  muted-dark: "#b7c4da"
  line-dark: "#35445c"
  panel-bg: "#101d31"
  panel-bar: "#142338"
  panel-ink: "#f1f6ff"
  panel-muted: "#b7c7df"
  panel-line: "#344762"
  panel-accent: "#a7c7ff"
  panel-active: "#233955"
  panel-ok: "#9be6ca"
  panel-stop: "#ffbbb1"
typography:
  display:
    fontFamily: "'Inter Variable', system-ui, sans-serif"
    fontSize: "clamp(2.7rem, 5vw, 4.6rem)"
    fontWeight: 750
    lineHeight: 1.13
    letterSpacing: "-.035em"
  landing-display:
    fontFamily: "'Inter Variable', system-ui, sans-serif"
    fontSize: "clamp(3.1rem, 6vw, 5.6rem)"
    fontWeight: 750
    lineHeight: 0.99
    letterSpacing: "-.04em"
  headline:
    fontFamily: "'Inter Variable', system-ui, sans-serif"
    fontSize: "clamp(2rem, 4vw, 3.05rem)"
    fontWeight: 730
    lineHeight: 1.13
    letterSpacing: "-.035em"
  title:
    fontFamily: "'Inter Variable', system-ui, sans-serif"
    fontSize: "1.12rem"
    fontWeight: 700
    lineHeight: 1.13
    letterSpacing: "-.035em"
  body:
    fontFamily: "'Inter Variable', system-ui, sans-serif"
    fontSize: "1rem"
    lineHeight: 1.6
  action:
    fontFamily: "'Inter Variable', system-ui, sans-serif"
    fontSize: ".92rem"
    fontWeight: 650
    lineHeight: 1.6
  label:
    fontFamily: "'JetBrains Mono Variable', ui-monospace, monospace"
    fontSize: ".76rem"
    fontWeight: 600
    lineHeight: 1.45
rounded:
  detail: ".3rem"
  control: ".55rem"
  card: ".8rem"
  frame: ".9rem"
  panel: ".95rem"
  pill: "99px"
spacing:
  gutter: "1.5rem"
  gutter-tablet: "1.25rem"
  gutter-mobile: "1rem"
  action-gap: ".65rem"
  workflow-row: ".85rem"
  section: "clamp(4rem, 8vw, 7rem)"
components:
  button-primary:
    backgroundColor: "{colors.accent}"
    textColor: "{colors.on-accent}"
    typography: "{typography.action}"
    rounded: "{rounded.control}"
    padding: ".69rem 1.06rem"
  button-primary-hover:
    backgroundColor: "{colors.accent-hover}"
  button-secondary:
    backgroundColor: "{colors.elevated}"
    textColor: "{colors.ink}"
    typography: "{typography.action}"
    rounded: "{rounded.control}"
    padding: ".69rem 1.06rem"
  button-icon:
    backgroundColor: "{colors.elevated}"
    textColor: "{colors.ink}"
    rounded: "{rounded.control}"
  theme-selector:
    textColor: "{colors.muted}"
    rounded: ".5rem"
    padding: ".15rem .4rem"
  nav-link:
    textColor: "{colors.muted}"
    padding: ".5rem 0"
  nav-link-current:
    textColor: "{colors.accent-ink}"
  docs-search-field:
    rounded: "8px"
    height: "51.2px"
    padding: "0 56px 0 43.2px"
  release-pill:
    backgroundColor: "{colors.amber-soft}"
    textColor: "{colors.amber}"
    typography: "{typography.label}"
    rounded: "{rounded.pill}"
    padding: ".25rem .56rem"
  gallery-frame:
    backgroundColor: "{colors.elevated}"
    rounded: "{rounded.frame}"
  storage-simulation:
    backgroundColor: "{colors.panel-bg}"
    textColor: "{colors.panel-ink}"
    rounded: "{rounded.panel}"
  workflow-row:
    padding: ".85rem 0"
  upload-failure:
    backgroundColor: "{colors.red-soft}"
    textColor: "{colors.red}"
    rounded: ".5rem"
    padding: ".58rem .7rem"
---

# Design System: Saefr Photos

## Overview

**Creative North Star: "Cool-slate developer tool"**

Saefr Photos uses a cool-slate developer-tool palette, compact controls, and enough open space to read the page in sections. The dark drive-state simulation is the homepage’s opening demonstration. A labeled gallery wireframe and an upload sequence with a failure branch explain the rest of the workflow.

Marketing and documentation share color roles, a type pairing, and a theme preference. Marketing uses generous section spacing and fluid headings. Documentation retains Starlight’s reading layout and navigation.

**Key Characteristics:**

- Cool slate surfaces, cobalt actions, and subdued borders.
- Inter for prose and navigation, with JetBrains Mono for technical labels and code.
- A dark storage simulation with a labeled result for each drive state.
- A labeled gallery wireframe, ruled workflow list, and branching upload sequence.
- Light and dark palettes with matching semantic roles.

## Colors

### Primary

- **Cobalt** fills primary actions in both themes. White stays fixed on these fills. The hover fill deepens to Cobalt Hover.
- **Accent Ink** colors action links, technical icons, and selected labels. **Accent Soft** backs selected controls, active documentation links, and the setup callout.
- Keyboard focus uses Cobalt in light mode and the lighter Accent Ink in dark mode.

### Secondary

- **Amber** pairs dark text with a soft tint for the Alpha release marker.
- **Green** marks available Alpha features. **Red** and **Red Soft** distinguish the labeled verification failure branch in the upload sequence.
- In the storage panel, **Panel OK** and **Panel Stop** color the circuit trace, selected radio border, and outcome icon and label. **Panel Accent** colors controls, links, and focus outlines.

### Neutral

- **Canvas** is the page ground. **Surface** marks bands, sidebars, and recessed controls. **Elevated** carries cards, the gallery frame, and documentation navigation.
- **Ink** draws headlines and labels. **Muted** carries explanatory copy and idle navigation. **Line** separates regions and outlines controls.
- **Panel Background** stays dark across both page themes. **Panel Bar** distinguishes the header, drawing area, and footer. **Panel Ink** and **Panel Muted** carry copy, while **Panel Line** divides regions and **Panel Active** fills the selected radio.

**The Status Rule.** Pair semantic color with a visible label and, for the storage simulation, a status icon.

## Typography

Inter Variable carries headings, body text, navigation, and controls, with a system sans-serif fallback. JetBrains Mono Variable carries version identifiers, the gallery address, the storage panel’s file and volume labels, and documentation code, with a UI monospace fallback.

- **Display** uses a tight, fluid heading (2.7–4.6rem, 750 weight, 1.13 line height). The homepage display is larger and tighter (3.1–5.6rem, .99 line height) and bounded at 13ch.
- **Headline and title** step from fluid section headings (2–3.05rem, 730 weight) to compact subsection headings (1.12rem, 700 weight). Standard headings share slightly negative tracking (-.035em).
- **Body** uses a relaxed line height (1rem at 1.6). Lead copy grows fluidly, and supporting labels and captions sit below body size.
- **Action labels** use compact semibold Inter (.92rem, 650 weight). The **Alpha marker** uses semibold mono (.76rem, 600 weight).

**The Technical Type Rule.** Use monospace for values a reader may recognize or copy, such as version strings, addresses, and commands.

## Layout

Marketing uses a centered wrapper capped at 74rem with 1.5rem gutters on wide screens. Section spacing scales between 4rem and 7rem. Introductory section copy is capped at 42rem, and Starlight article content at 48rem. The homepage heading, release, setup copy, and actions sit above a full-width storage panel. The library section pairs the gallery preview and workflow list, and the upload sequence displays four steps in order.

- At **900px and below**, gutters step to 1.25rem.
- At **768px and below**, the hero introduction and library section stack, the footer uses two columns, and a modal navigation drawer replaces the desktop links and setup action.
- At **600px and below**, the storage controls occupy a full-width row above the drawing and result, which remain side by side. The upload steps stack and their horizontal arrows drop out.
- At **510px and below**, gutters reach 1rem, and the Alpha scope and roadmap layouts use one column.

## Elevation & Depth

Tonal changes and one-pixel borders give surfaces structure. The fixed dark storage panel uses a slightly lighter band for its header, drawing, and footer. Workflow rows and upload steps sit directly on their section backgrounds, with rules that separate rows or connect steps. The sticky header uses a 96% canvas tint and 12px backdrop blur. The mobile drawer uses a translucent navy backdrop.

**The Surface Rule.** Use the surface tone and a thin border to mark a section or container boundary.

## Shapes

Small details such as gallery tiles and address chrome use small corners (.3rem). Standard actions and icon controls use modest rounding (.55rem). Scope cards (.8rem) and larger frames (.9rem) step up slightly. The version marker uses a full pill (99px). The gallery frame and storage panel clip their contents to the outer radius.

## Components

### Buttons

The primary action uses a Cobalt fill and white text. The secondary action uses the Elevated surface and a Line border. Both use the same compact radius and padding with room for a stroke icon. Hover deepens the primary fill or turns the secondary border to Accent Ink. Keyboard focus draws a two-pixel outline with a four-pixel offset. The header uses a compact primary variant.

### Navigation and theme controls

The sticky header pairs the Saefr cloud-and-house logo and wordmark with subdued navigation. The header, footer, and documentation use the matching light or dark logo. The favicon and gallery wireframe use the transparent mark, and link previews use the square organization artwork. Hover and current-page links use Accent Ink. The bordered native theme selector offers Auto, Light, and Dark and shares its preference with documentation. On smaller screens, a bordered icon button opens the native modal drawer. Documentation uses Starlight navigation and search with the shared palette.

### Storage simulation

The homepage simulation groups native drive-state radios, a drive and signal drawing, and a labeled result in one dark panel. The selected option shares its mint or coral color with the active trace and the outcome icon and label. Keyboard focus uses a separate pale-blue outline, and state changes announce the result. In the allowed state, the trace draws once when reduced motion is off. In the blocked state, the outgoing trace stops at the drive. The footer links to the upload sequence.

### Gallery preview and workflow list

The browser frame has muted chrome and a local address. The wireframe places a selected Photos route beside a three-column, two-row grid of cool placeholders inside a 16:10 viewport. The caption identifies the preview as a gallery wireframe while genuine captures are unavailable. Theme-specific captures use the matching theme when both are present. The adjacent workflow list uses blue stroke icons, compact headings, and hairline row dividers.

### Upload sequence

The ordered sequence runs from submission through drive verification and media writing to asset recording. Stroke icons and thin arrow rules show the main path on wide screens. A dashed connector from the verification step points to a tinted, labeled branch describing where the upload stops.

### Release marker and Alpha scope

The release marker combines an Amber pill, a dot, and a monospace version string. Elevated, outlined scope cards pair icons with lists of features available in the Alpha or planned on the roadmap.

## Do's and Don'ts

### Do

- **Do** use the shared light and dark semantic roles across marketing and documentation.
- **Do** label wireframes and simulations where they appear.
- **Do** retain a visible keyboard outline on controls and links.

### Don't

- **Don't** use red, green, or amber as a replacement for a written status.
- **Don't** present placeholders as captured product screens.
