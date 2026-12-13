// @ts-check
import { defineConfig } from 'astro/config';
import fumadocs from '@fumadocs/astro';
import sitemap from '@astrojs/sitemap';
import { remarkMdxMermaid } from '@fumadocs/satteri/remark-mdx-mermaid';
import tailwindcss from '@tailwindcss/vite';

const site = 'https://docs.saefr.app';

// Legacy flat routes and renamed pages that only exist as redirects (see the
// `redirects` map below). They must never appear in the sitemap, or Google
// would index redirect stubs instead of the canonical pages.
const redirectPaths = new Set([
  '/overview',
  '/quickstart',
  '/architecture',
  '/security',
  '/limitations',
  '/01-overview/features-and-roadmap',
  '/05-architecture-and-contributions/architecture-and-contributions',
  '/06-roadmap-and-faq/roadmap-and-faq',
]);

export default defineConfig({
  site,
  output: 'static',
  // Fumadocs generates links without a trailing slash (`/01-overview/about`).
  // `ignore` lets both those links and the older `/…/` URLs resolve, so the
  // sidebar never lands on a 404.
  trailingSlash: 'ignore',
  // Old flat routes from the first docs release, kept alive for bookmarks.
  redirects: {
    '/overview': '/01-overview/what-is-saefr-photos/',
    '/quickstart': '/02-install/docker-compose/',
    '/architecture': '/05-architecture-and-contributions/architecture/',
    '/security': '/04-administration/administration-and-security/',
    '/limitations': '/05-architecture-and-contributions/architecture/',
    // Renamed hand-written pages after deduplication in favour of the
    // CI/CD-synced saefr-photos docs (see scripts/sync-from-photos.mjs).
    '/01-overview/features-and-roadmap': '/01-overview/features/',
    '/05-architecture-and-contributions/architecture-and-contributions':
      '/05-architecture-and-contributions/contributing/',
    '/06-roadmap-and-faq/roadmap-and-faq': '/06-roadmap-and-faq/faq/',
  },
  vite: { plugins: [tailwindcss()] },
  integrations: [
    sitemap({
      filter: (page) => {
        const { pathname } = new URL(page);
        const path = pathname.replace(/\/$/, '') || '/';
        return (
          !redirectPaths.has(path) &&
          path !== '/404' &&
          !pathname.endsWith('.md') &&
          !pathname.startsWith('/api/')
        );
      },
      serialize(item) {
        const url = new URL(item.url);
        if (!url.pathname.endsWith('/')) url.pathname += '/';
        item.url = url.href;
        return item;
      },
    }),
    fumadocs({
      // Docs live at the site root, so the existing URLs keep working.
      collections: {
        docs: { dir: 'src/content/docs' },
      },
      components: './src/components/mdx.tsx',
      // ```mermaid blocks become <Mermaid chart="…" />, which renders
      // client-side and follows the light/dark theme.
      mdastPlugins: [remarkMdxMermaid()],
    }),
  ],
});
