import { IconMoon, IconSun } from '@tabler/icons-react';
import { Link, NavLink } from 'react-router-dom';
import { DOCS, DOCS_URL, GITHUB_URL } from '../../data/links';
import { ExternalLink } from '../ui/Icons';

export default function SiteHeader() {
  return (
    <header className="site-header" data-header>
      <div className="header-inner">
        <div className="header-brand">
          <Link className="brand" to="/" aria-label="Saefr Photos home">
            <b>Saefr</b>
            <span>Photos</span>
          </Link>
        </div>
        <nav className="header-nav" aria-label="Primary">
          <NavLink
            to="/roadmap"
            className={({ isActive }) => (isActive ? 'is-active' : undefined)}
          >
            Roadmap
          </NavLink>
          <a href={DOCS_URL} target="_blank" rel="noreferrer">
            Docs
            <ExternalLink className="external-icon" />
          </a>
          <a href={GITHUB_URL} target="_blank" rel="noreferrer">
            GitHub
            <ExternalLink className="external-icon" />
          </a>
        </nav>
        <div className="header-controls">
          <a className="header-install" href={DOCS.quickstart} target="_blank" rel="noreferrer">
            Quick Install
          </a>
          <span className="header-divider" aria-hidden="true" />
          <button
            className="icon-button"
            type="button"
            data-theme-toggle
            aria-label="Switch to light mode"
            title="Switch theme"
          >
            <IconMoon className="theme-moon" size={19} stroke={1.7} aria-hidden="true" />
            <IconSun className="theme-sun" size={19} stroke={1.7} aria-hidden="true" />
          </button>
        </div>
      </div>
    </header>
  );
}
