import { Link } from 'react-router-dom';
import { GITHUB_PATH, GITHUB_URL, ORG_URL, footerColumns } from '../../data/links';
import type { FooterLink } from '../../data/links';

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
  return (
    <footer className="site-footer">
      <div className="footer-sky">
        <div className="grass-card">
          <div className="footer-top">
            <div className="footer-brand">
              <h2>
                <b>Saefr</b> Photos
              </h2>
              <p>
                Self-hosted photo gallery by{' '}
                <a href={ORG_URL} target="_blank" rel="noreferrer">
                  Saefr-app
                </a>
              </p>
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
          </div>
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
