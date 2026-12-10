import { Link, NavLink } from 'react-router-dom';
import { DOCS_URL, GITHUB_URL } from '../../data/links';

export default function SiteHeader() {
  return (
    <header className="site-header" data-header>
      <div className="header-inner">
        <Link className="brand" to="/" aria-label="Saefr Photos home">
          <img src="/landing/mark.webp" alt="" width={27} height={27} />
          <span>
            Saefr <b>Photos</b>
          </span>
        </Link>
        <nav className="header-nav" aria-label="Primary">
          <NavLink
            to="/roadmap"
            className={({ isActive }) => (isActive ? 'is-active' : undefined)}
          >
            Roadmap
          </NavLink>
          <a href={DOCS_URL}>Docs</a>
          <a href={GITHUB_URL} target="_blank" rel="noreferrer">
            GitHub
          </a>
        </nav>
        <div className="header-controls">
          <button
            className="icon-button"
            type="button"
            data-theme-toggle
            aria-label="Switch to light mode"
            title="Switch theme"
          >
            <svg
              className="theme-moon"
              viewBox="0 0 24 24"
              width={18}
              height={18}
              fill="none"
              stroke="currentColor"
              strokeWidth={1.6}
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M20.4 14.6A8.8 8.8 0 0 1 9.4 3.6a8.8 8.8 0 1 0 11 11Z" />
            </svg>
            <svg
              className="theme-sun"
              viewBox="0 0 24 24"
              width={18}
              height={18}
              fill="none"
              stroke="currentColor"
              strokeWidth={1.6}
              strokeLinecap="round"
              aria-hidden="true"
            >
              <circle cx="12" cy="12" r="4" />
              <path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.2 5.2l1.4 1.4M17.4 17.4l1.4 1.4M18.8 5.2l-1.4 1.4M6.6 17.4l-1.4 1.4" />
            </svg>
          </button>
        </div>
      </div>
    </header>
  );
}
