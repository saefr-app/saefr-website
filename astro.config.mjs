import { defineConfig } from 'astro/config';
import starlight from '@astrojs/starlight';
import tailwind from '@tailwindcss/vite';

export default defineConfig({
  site: 'https://saefr.app',
  output: 'static',
  trailingSlash: 'always',
  redirects: {
    '/docs': '/photos/docs/overview/',
    '/docs/overview': '/photos/docs/overview/',
    '/docs/quickstart': '/photos/docs/quickstart/',
    '/docs/architecture': '/photos/docs/architecture/',
    '/docs/security': '/photos/docs/security/',
    '/docs/limitations': '/photos/docs/limitations/',
    '/photos/docs': '/photos/docs/overview/',
    '/roadmap': '/photos/roadmap/',
  },
  vite: { plugins: [tailwind()] },
  integrations: [
    starlight({
      title: 'Saefr Photos',
      disable404Route: true,
      description: 'Documentation for the Saefr Photos Linux Alpha.',
      favicon: '/brand/saefr.svg',
      logo: { src: './src/assets/saefr.svg' },
      social: [{ icon: 'github', label: 'GitHub', href: 'https://github.com/saefr-app/saefr-photos' }],
      editLink: { baseUrl: 'https://github.com/saefr-app/saefr-website/edit/main/' },
      customCss: ['./src/styles/tailwind.css', './src/styles/tokens.css', './src/styles/docs.css'],
      sidebar: [
        { label: 'Getting started', items: [{ slug: 'photos/docs/overview' }, { slug: 'photos/docs/quickstart' }] },
        { label: 'Core concepts', items: [{ slug: 'photos/docs/architecture' }, { slug: 'photos/docs/security' }] },
        { label: 'Operations', items: [{ slug: 'photos/docs/limitations' }, { label: 'Product roadmap', link: '/photos/roadmap/' }] },
      ],
    }),
  ],
});
