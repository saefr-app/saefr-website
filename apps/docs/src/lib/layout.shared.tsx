import type { BaseLayoutProps } from 'fumadocs-ui/layouts/shared';
import { gitConfig } from './shared';

export function baseOptions(): BaseLayoutProps {
  return {
    nav: {
      title: (
        <span className="saefr-brand">
          <span className="saefr-brand__name">Saefr</span>
          <span className="saefr-brand__muted">Photos</span>
        </span>
      ),
      url: '/',
    },
    githubUrl: `https://github.com/${gitConfig.user}/${gitConfig.repo}`,
    links: [
      { text: 'Website', url: 'https://saefr.app', external: true },
      { text: 'Roadmap', url: 'https://saefr.app/roadmap/', external: true },
    ],
  };
}
