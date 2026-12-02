# Saefr Photos website

Work in progress for the Saefr Photos Hero Alpha. The website builds to static files with TypeScript, Astro 7, Starlight 0.43, and Tailwind CSS 4.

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

## Screenshot assets

Add authentic 1280 × 800 WebP captures at `public/images/photos/hero-gallery-light.webp` and `public/images/photos/hero-gallery-dark.webp`. The landing page uses the selected theme's capture when both exist. Until the files are available, it displays a labeled gallery wireframe.

## Hosting

Cloudflare Workers Static Assets can serve the `dist/` directory using the included Wrangler configuration. For a Git-connected Worker, set the build command to `npm run build`, the deploy command to `npx wrangler deploy`, and the preview command to `npx wrangler versions upload`. For Cloudflare Pages, use `npm run build` and `dist` as the output directory. Set Node.js 24 in either build environment. Attach the custom domain after the first deployment.
