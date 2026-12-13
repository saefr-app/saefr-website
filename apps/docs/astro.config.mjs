// @ts-check
import { defineConfig } from 'astro/config';
import fumadocs from '@fumadocs/astro';
import { remarkMdxMermaid } from '@fumadocs/satteri/remark-mdx-mermaid';
import tailwindcss from '@tailwindcss/vite';

const site = 'https://docs.saefr.app';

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
