# Saefr Photos website

The public website for [Saefr Photos](https://github.com/saefr-app/saefr-photos):
a private, open-source, self-hosted photo library for Linux.

The repo holds two independent apps:

| Path        | App                       | Domain            | Stack                       |
| ----------- | ------------------------- | ----------------- | --------------------------- |
| `apps/web`  | Landing, roadmap          | `saefr.app`       | React 19 + Vite + TS        |
| `apps/docs` | Product documentation      | `docs.saefr.app`  | Astro + Fumadocs (React)    |

`demo.saefr.app` is owned by Kartik and is **not** built from this repo.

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

- `apps/web/dist` — static SPA.
- `apps/docs/dist` — static Fumadocs site.

## Repository layout

```text
apps/
  web/               React landing site
    public/          landing assets
    src/
      components/    layout, sections, ui
      data/          links, roadmap, landing data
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
- The fixed header keeps the Saefr Photos wordmark on the left, a centred
  Roadmap/Docs/GitHub nav, and the theme toggle on the right. `/roadmap` renders
  a dated vertical timeline (current Alpha plus planned Beta and v1.0) from
  `apps/web/src/data/roadmap.ts`, after a project-log style reference.
- Demo media ships as optimised local assets in `apps/web/public/landing`.
