# AGENTS

Working notes for coding agents in this repository.

## Layout

- `apps/web` — React 19 + Vite + TypeScript SPA (`saefr.app`). Routes: `/`,
  `/features/`, `/roadmap/`, `*` (404).
- `apps/docs` — Astro + Starlight (`docs.saefr.app`). Content is in
  `apps/docs/src/content/docs`; root-level slugs are the public URLs.
- `brand/` — canonical logos, social image, and a copy of the design tokens.
- Each app has its own `package.json` and `package-lock.json`. Do not add a
  root workspace, Turborepo, or Nx. Root `package.json` only orchestrates with
  `npm --prefix`.

## Commands

```powershell
npm run install:all
npm run dev:web
npm run dev:docs
npm run build
npm run check
```

Use Node 24 (`apps/web/.nvmrc`, `apps/docs/.nvmrc`). On this machine Node 24 is
`C:\saefr-demo\node24\node.exe`; run npm through
`C:\Users\Poorva\AppData\Roaming\npm\node_modules\npm\bin\npm-cli.js` when the
default npm would pick up Node 22.

## Deployment

- Do **not** deploy the frontend, `docs.saefr.app`, `demo.saefr.app`, or the
  `saefr-demo` Worker. Kartik owns deployment.
- CI (`.github/workflows/ci.yml`) builds both apps only.
- `apps/web/dist` is an SPA and relies on `apps/web/public/_redirects`.

## Conventions

- Windows + PowerShell. Use `curl.exe`, never the `curl` alias.
- Write scripts as UTF-8 without BOM.
- The web design system is `apps/web/src/styles/photos-landing.css`. Subpages
  add styles in `apps/web/src/styles/marketing.css`; do not import the old
  `marketing.css` from the previous Astro site (it is not part of the repo).
- Motion must match the approved prototype. The homepage animation lives in
  `apps/web/src/lib/landing-motion.ts`; keep its timings and geometric maths
  intact, and preserve the cleanup returned by `initLandingMotion()`.
- The footer ID badges use the vendored React Bits lanyard in
  `apps/web/src/components/lanyard/` (`Lanyard.tsx`). `LanyardTag.tsx` paints the
  card faces, lazy-loads the canvas near the viewport, and keeps the static
  fallback for reduced motion or no WebGL. Keep the badges draggable, throwable
  and click-to-flip. Both badges share one full-bleed stage: 100% width, a
  viewport-relative height, and no fixed card dimensions. The canvases are
  `pointer-events: none`; each instance listens on `window` and raycasts only its
  own card. The camera re-frames on resize and drag/throw limits clamp the card's
  centre from its rotated, perspective-projected footprint, so the card can be
  pulled across the whole screen without being clipped into a sheared shape.
  Keep the V-shaped pair of dark-grey straps (single anchor, two eyelets) and the
  same label on both card faces. Keep the CTA/footer paddings compact.
- Chrome (theme, header scrolled state, footer year) lives in
  `apps/web/src/lib/chrome.ts` and is initialised once by `SiteLayout`. The
  header keeps the brand left, the Roadmap/Docs/GitHub nav centred and only the
  theme toggle on the right. Roadmap content lives in
  `apps/web/src/data/roadmap.ts` and renders as a dated vertical timeline;
  preserve the current/planned states and the card/rail structure. Each card is
  collapsible via a chevron toggle (Alpha open by default), with the details
  list in a `hidden` region driven by `aria-expanded`.
- Centralise outbound URLs in `apps/web/src/data/links.ts`; docs links point at
  `https://docs.saefr.app/...`.
- Keep animations and dialogs usable with keyboard and reduced motion.
- Docs links are root-relative: `/overview/`, `/quickstart/`, `/architecture/`,
  `/security/`, `/limitations/`. The roadmap link is absolute to
  `https://saefr.app/roadmap/`.

## Verification

- `npm run build` must pass for both apps.
- For visual checks, run `npm run preview:web` (port 4173) and use headless
  Chrome at `C:\Program Files\Google\Chrome\Application\chrome.exe`.
  Light theme: `--blink-settings=preferredColorScheme=1`.
  Reduced motion: `--force-prefers-reduced-motion`.
- Reference renders live in `C:\saefr-demo\psd\composite.png` and the prototype
  notes in `C:\saefr-demo\doop\prototype-anim.txt`.
