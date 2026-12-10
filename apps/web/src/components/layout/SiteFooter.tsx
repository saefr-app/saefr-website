import { Link, useLocation } from 'react-router-dom';
import { GITHUB_PATH, GITHUB_URL, footerColumns } from '../../data/links';
import type { FooterLink } from '../../data/links';
import LanyardTag from '../lanyard/LanyardTag';

function FooterAnchor({ link }: { link: FooterLink }) {
  if (link.external) {
    return (
      <a href={link.href} target="_blank" rel="noreferrer">
        {link.label}
      </a>
    );
  }
  return <Link to={link.href}>{link.label}</Link>;
}

export default function SiteFooter() {
  const { pathname } = useLocation();
  // The lanyard badges are a landing-page flourish; subpages keep the footer
  // and its GitHub button without the two hanging cards.
  const showBadges = pathname === '/';

  return (
    <footer className={`site-footer${showBadges ? '' : ' site-footer--plain'}`}>
      <section className="cta-section" id="download" aria-labelledby="cta-title">
        <h2 className="sr-only" id="cta-title">
          Open source and self-hosted
        </h2>
        {showBadges && (
          <div className="cta-labels">
            {['Open source', 'Self-hosted'].map((label, index) => (
              <LanyardTag key={label} label={label} side={index === 0 ? 'left' : 'right'} />
            ))}
          </div>
        )}
        <div className="wrap">
          <a
            className="cta-github"
            href={GITHUB_URL}
            target="_blank"
            rel="noreferrer"
            aria-label="Steal our code on GitHub"
          >
            <span className="cta-github-copy">
              <span className="cta-github-label">Steal our Code</span>
              <span className="cta-github-note">(legally)</span>
            </span>
            <span className="cta-github-mark" aria-hidden="true">
              <svg viewBox="0 0 24 24" width={20} height={20} fill="currentColor" aria-hidden="true">
                <path d={GITHUB_PATH} />
              </svg>
            </span>
          </a>
        </div>
      </section>

      <div className="footer-sky">
        <div className="footer-landmark" role="img" aria-label="Saefr house-cloud mark" />
        <div className="grass-card">
          <div className="footer-brand">
            <h2>Saefr Photos</h2>
            <p>Open-source, self-hosted photo management by Saefr.</p>
          </div>
          <nav className="footer-links" aria-label="Footer">
            {footerColumns.map((column) => (
              <div className="footer-group" key={column.title}>
                <h3>{column.title}</h3>
                <ul>
                  {column.links.map((link) => (
                    <li key={link.label}>
                      <FooterAnchor link={link} />
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </nav>
          <div className="footer-bottom">
            <span>
              © <span data-year>{new Date().getFullYear()}</span> Saefr contributors
            </span>
            <a
              href={GITHUB_URL}
              target="_blank"
              rel="noreferrer"
              aria-label="Saefr Photos on GitHub"
              title="Saefr Photos on GitHub"
            >
              <svg viewBox="0 0 24 24" width={20} height={20} fill="currentColor" aria-hidden="true">
                <path d={GITHUB_PATH} />
              </svg>
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
