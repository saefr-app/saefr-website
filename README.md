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

The homepage renders `PhotosLanding.astro`. Product docs live in `src/content/docs/photos/docs/` and the roadmap lives at `/photos/roadmap/`.

The Help Center at `/help/` uses Starlight’s search index and links to the existing product docs.

## Screenshot assets

Add 1280 × 800 PNG captures in `public/screenshots/` and rebuild. The site finds each capture by its name and theme, using a labeled illustrative preview for any capture that is still missing.

| Showcase | Light | Dark |
| --- | --- | --- |
| Hero gallery | `hero-light.png` | `hero-dark.png` |
| Full-resolution viewer | `feature-gallery-light.png` | `feature-gallery-dark.png` |
| Upload queue | `feature-upload-light.png` | `feature-upload-dark.png` |
| Trash | `feature-trash-light.png` | `feature-trash-dark.png` |
| Account administration | `feature-users-light.png` | `feature-users-dark.png` |

## Hosting

Cloudflare Workers Static Assets can serve the `dist/` directory using the included Wrangler configuration. For a Git-connected Worker, set the build command to `npm run build`, the deploy command to `npx wrangler deploy`, and the preview command to `npx wrangler versions upload`. For Cloudflare Pages, use `npm run build` and `dist` as the output directory. Set Node.js 24 in either build environment. Attach the custom domain after the first deployment.
