# Saefr Photos website

Work in progress for the Saefr Photos Alpha. The website builds to static files with TypeScript, Astro 7, Starlight 0.43, and Tailwind CSS 4.

## Local development

Use Node.js 24.

```sh
npm ci
npm run dev
npm run check
npm run build
npm run preview
```

The homepage renders `PhotosLanding.astro`. The feature showcase is at `/features/`, the roadmap is at `/photos/roadmap/`, and Starlight docs live in `src/content/docs/photos/docs/`.

## Screenshot assets

Add 1280 × 800 PNG captures in `public/screenshots/` and rebuild. The site finds each capture by its name and theme, using a labeled illustrative preview for any capture that is still missing.

| Showcase | Light | Dark |
| --- | --- | --- |
| Photo library home screen | `hero-light.png` | `hero-dark.png` |
| Photo viewer | `viewer-light.png` | `viewer-dark.png` |
| Upload queue | `upload-light.png` | `upload-dark.png` |
| Trash | `trash-light.png` | `trash-dark.png` |
| Account administration | `admin-users-light.png` | `admin-users-dark.png` |

## Hosting

Cloudflare Workers Static Assets can serve the `dist/` directory using the included Wrangler configuration. For a Git-connected Worker, set the build command to `npm run build`, the deploy command to `npx wrangler deploy`, and the preview command to `npx wrangler versions upload`. For Cloudflare Pages, use `npm run build` and `dist` as the output directory. Set Node.js 24 in either build environment. Attach the custom domain after the first deployment.
