import { defineConfig } from 'astro/config';
import starlight from '@astrojs/starlight';
import tailwind from '@tailwindcss/vite';

const site = 'https://saefr.app';

export default defineConfig({
  site,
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
      favicon: '/brand/saefr-mark.png',
      logo: {
        light: './src/assets/brand/saefr-light.png',
        dark: './src/assets/brand/saefr-dark.png',
      },
      head: [
        { tag: 'meta', attrs: { name: 'twitter:card', content: 'summary' } },
        { tag: 'meta', attrs: { property: 'og:image', content: new URL('/brand/saefr-social.jpg', site).href } },
        { tag: 'meta', attrs: { property: 'og:image:alt', content: 'Saefr logo over blue sky and green hills' } },
      ],
      social: [{ icon: 'github', label: 'GitHub', href: 'https://github.com/saefr-app/saefr-photos' }],
      editLink: { baseUrl: 'https://github.com/saefr-app/saefr-website/edit/main/' },
      customCss: ['./src/styles/tailwind.css', './src/styles/tokens.css', './src/styles/docs.css'],
      components: {
        ThemeSelect: './src/components/shared/ThemeToggle.astro',
        PageTitle: './src/components/photos/GuideTitle.astro',
      },
      expressiveCode: {
        styleOverrides: {
          codeBackground: ({ theme }) => theme.type === 'dark' ? '#111113' : '#f5f7fb',
          borderColor: ({ theme }) => theme.type === 'dark' ? '#26262a' : '#e2e8f0',
        },
      },
      sidebar: [
        { label: 'Help Center', slug: 'help' },
        { label: 'Getting started', items: [{ slug: 'photos/docs/overview' }, { slug: 'photos/docs/quickstart' }] },
        { label: 'Core concepts', items: [{ slug: 'photos/docs/architecture' }, { slug: 'photos/docs/security' }] },
        { label: 'Operations', items: [{ slug: 'photos/docs/limitations' }, { label: 'Product roadmap', link: '/photos/roadmap/' }] },
      ],
    }),
  ],
});
