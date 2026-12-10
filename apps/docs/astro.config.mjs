import { defineConfig } from 'astro/config';
import starlight from '@astrojs/starlight';
import tailwind from '@tailwindcss/vite';

const site = 'https://docs.saefr.app';

export default defineConfig({
  site,
  output: 'static',
  trailingSlash: 'always',
  vite: { plugins: [tailwind()] },
  integrations: [
    starlight({
      title: 'Saefr Photos',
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
      social: [
        { icon: 'github', label: 'GitHub', href: 'https://github.com/saefr-app/saefr-photos' },
        { icon: 'external', label: 'Saefr Photos website', href: 'https://saefr.app' },
      ],
      editLink: { baseUrl: 'https://github.com/saefr-app/saefr-website/edit/main/apps/docs/' },
      customCss: ['./src/styles/tailwind.css', './src/styles/tokens.css', './src/styles/docs.css'],
      components: { ThemeSelect: './src/components/ThemeToggle.astro' },
      expressiveCode: {
        styleOverrides: {
          codeBackground: ({ theme }) => theme.type === 'dark' ? '#111113' : '#f5f7fb',
          borderColor: ({ theme }) => theme.type === 'dark' ? '#26262a' : '#e2e8f0',
        },
      },
      sidebar: [
        { label: 'Getting started', items: [{ slug: 'overview' }, { slug: 'quickstart' }] },
        { label: 'Core concepts', items: [{ slug: 'architecture' }, { slug: 'security' }] },
        {
          label: 'Operations',
          items: [
            { slug: 'limitations' },
            { label: 'Product roadmap', link: 'https://saefr.app/roadmap/' },
          ],
        },
      ],
    }),
  ],
});
