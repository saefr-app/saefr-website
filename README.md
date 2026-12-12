# Saefr Photos website

The public website for [Saefr Photos](https://github.com/saefr-app/saefr-photos):
a private, open-source, self-hosted photo library for Linux.

The repo holds two independent apps:

| Path        | App                       | Domain            | Stack                       |
| ----------- | ------------------------- | ----------------- | --------------------------- |
| `apps/web`  | Landing, features, roadmap | `saefr.app`       | React 19 + Vite + TS        |
| `apps/docs` | Product documentation      | `docs.saefr.app`  | Astro + Fumadocs (React)    |

`demo.saefr.app` and the `saefr-demo` Worker are owned by Kartik and are **not**
built or deployed from this repo.

## Requirements

- Node.js 24 (`apps/*/.nvmrc`)
- npm 11

## Development

Install each app once:

```powershell
npm run install:all
```

Run the app you are working on:

```powershell
npm run dev:web    # http://localhost:5173
npm run dev:docs   # http://localhost:4321
```

## Build and check

```powershell
npm run build      # builds both apps in sequence
npm run check      # type checks both apps
```

Production output:

- `apps/web/dist` — static SPA. Needs the `_redirects` fallback (`index.html 200`).
- `apps/docs/dist` — static Fumadocs site.

## Repository layout

```text
apps/
  web/               React landing site
    public/          brand + landing assets, previews
    src/
      components/    layout, sections, lanyard, ui
      data/          links, features, roadmap, landing data
      lib/           chrome, motion, seo
      pages/         route components
      styles/        photos-landing.css (design system), marketing.css
  docs/              Astro + Fumadocs docs (Spacious layout)
    src/content/docs/ six numbered sections: overview, install, using, administration,
                       architecture, roadmap & FAQ, ordered by `meta.json`
    src/components/  Fumadocs islands: provider, docs layout, search, MDX
    src/lib/         source loader, shared nav/git config
    src/pages/       catch-all docs route, 404, static search endpoint
brand/               canonical logos and design tokens
.github/workflows/   CI builds both apps
```

## Design notes

- `apps/web/src/styles/photos-landing.css` is the web design system: tokens,
  reset, header, buttons, hero, compare section, CTA and footer. Subpages reuse
  its tokens and chrome through `marketing.css`.
- The homepage motion is a direct port of the approved prototype. It lives in
  `apps/web/src/lib/landing-motion.ts` and mounts through `initLandingMotion()`,
  which returns a full cleanup function for React strict mode.
- Headline motion respects `prefers-reduced-motion`; the reduced state is fully
  populated and static.
- The footer CTA uses React Bits' Lanyard component
  (`apps/web/src/components/lanyard/`): a three.js canvas badge with strap
  physics - drag or throw to swing, click to flip. Both badges share one
  full-bleed stage (100% width, viewport-relative height, no fixed card
  dimensions) rather than a card-sized column, so either badge can be dragged
  across the whole width of the screen. The canvas is `pointer-events: none`;
  each instance listens on `window` and raycasts only its own card. The camera
  re-frames on resize and drag/throw limits clamp the card's centre using its
  rotated, perspective-projected footprint, so no corner can be sheared off at
  the stage edge. Each badge hangs from a single anchor on two dark-grey straps
  that split into a V and thread through two eyelets in the card's top edge; the
  same label is printed on both faces so the tag reads correctly after a flip.
  The stage and footer paddings are compact so the CTA stays one short band. It
  lazy-loads near the viewport and falls back to the CSS/SVG badge for reduced
  motion or no WebGL.
- The fixed header keeps the Saefr mark on the left, a centred
  Roadmap/Docs/GitHub nav, and the theme toggle on the right. `/roadmap` renders
  a dated vertical timeline (current Alpha plus planned Beta and v1.0) from
  `apps/web/src/data/roadmap.ts`, after a project-log style reference.
- Media for demos is served from the R2 bucket; the site itself ships optimised
  local assets in `apps/web/public/landing`.
