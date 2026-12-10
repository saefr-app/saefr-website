// @ts-check
import { defineConfig } from 'astro/config';
import fumadocs from '@fumadocs/astro';
import tailwindcss from '@tailwindcss/vite';

const site = 'https://docs.saefr.app';

export default defineConfig({
  site,
  output: 'static',
  trailingSlash: 'always',
  // Old flat routes from the first docs release, kept alive for bookmarks.
  redirects: {
    '/overview': '/01-overview/what-is-saefr-photos/',
    '/quickstart': '/02-install/docker-compose/',
    '/architecture': '/05-architecture-and-contributions/architecture-and-contributions/',
    '/security': '/04-administration/administration-and-security/',
    '/limitations': '/06-roadmap-and-faq/roadmap-and-faq/',
  },
  vite: { plugins: [tailwindcss()] },
  integrations: [
    fumadocs({
      // Docs live at the site root, so the existing URLs keep working.
      collections: {
        docs: { dir: 'src/content/docs' },
      },
      components: './src/components/mdx.tsx',
    }),
  ],
});
