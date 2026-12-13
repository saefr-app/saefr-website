export const SITE_URL = 'https://saefr.app';
export const DOCS_URL = 'https://docs.saefr.app';
export const DEMO_URL = 'https://demo.saefr.app';
export const GITHUB_URL = 'https://github.com/saefr-app/saefr-photos';
export const ORG_URL = 'https://github.com/saefr-app';
export const ISSUES_URL = `${GITHUB_URL}/issues`;
export const RELEASES_URL = `${GITHUB_URL}/releases`;
export const DISCUSSIONS_URL = `${GITHUB_URL}/discussions`;

export const DOCS = {
  overview: `${DOCS_URL}/overview/`,
  quickstart: `${DOCS_URL}/quickstart/`,
  architecture: `${DOCS_URL}/05-architecture-and-contributions/architecture/`,
  contributing: `${DOCS_URL}/05-architecture-and-contributions/contributing/`,
  security: `${DOCS_URL}/security/`,
  limitations: `${DOCS_URL}/limitations/`,
};

export interface FooterLink {
  label: string;
  href: string;
  external?: boolean;
}

export interface FooterColumn {
  title: string;
  links: FooterLink[];
}

export const footerColumns: FooterColumn[] = [
  {
    title: 'Product',
    links: [
      { label: 'Home', href: '/' },
      { label: 'Roadmap', href: '/roadmap/' },
      { label: 'Demo', href: DEMO_URL, external: true },
    ],
  },
  {
    title: 'Documentation',
    links: [
      { label: 'Overview', href: DOCS.overview, external: true },
      { label: 'Quickstart', href: DOCS.quickstart, external: true },
      { label: 'Architecture', href: DOCS.architecture, external: true },
    ],
  },
  {
    title: 'Community',
    links: [
      { label: 'Issues', href: ISSUES_URL, external: true },
      { label: 'Releases', href: RELEASES_URL, external: true },
      { label: 'Discussions', href: DISCUSSIONS_URL, external: true },
    ],
  },
];

/** Official GitHub mark, used by the footer link. */
export const GITHUB_PATH =
  'M12 .5a11.5 11.5 0 0 0-3.64 22.4c.58.1.79-.25.79-.56v-2c-3.2.7-3.88-1.54-3.88-1.54-.52-1.33-1.28-1.68-1.28-1.68-1.05-.72.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.77 2.7 1.26 3.36.96.1-.75.4-1.26.73-1.55-2.55-.29-5.24-1.28-5.24-5.69 0-1.26.45-2.29 1.19-3.09-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.18 1.18a11 11 0 0 1 5.79 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.76.11 3.05.74.8 1.19 1.83 1.19 3.09 0 4.42-2.69 5.39-5.25 5.68.41.36.78 1.06.78 2.14v3.17c0 .31.21.67.8.56A11.5 11.5 0 0 0 12 .5Z';
