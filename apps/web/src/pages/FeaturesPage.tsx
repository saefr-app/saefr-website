import { Link } from 'react-router-dom';
import FeaturePreview from '../components/sections/FeaturePreview';
import { ArrowRight, HardDrive } from '../components/ui/Icons';
import { features } from '../data/features';
import { DOCS, GITHUB_URL } from '../data/links';
import { useSeo } from '../lib/seo';

const uploads = {
  id: 'uploads',
  title: 'Photo uploads',
  detail:
    'Add JPEG, PNG, or WebP photos from your browser. Each file can be up to 20 MiB, and Saefr keeps the original available for download.',
};

const rows = [
  { ...features[0], preview: 'gallery' },
  { ...uploads, preview: 'upload' },
  { ...features[1], preview: 'trash' },
  { ...features[2], preview: 'users' },
] as const;

export default function FeaturesPage() {
  useSeo({
    title: 'Alpha features — Saefr Photos',
    description:
      'Explore the photo library, uploads, Trash, private household accounts, and verified Linux storage in Saefr Photos Alpha.',
  });

  return (
    <main id="main-content" tabIndex={-1} className="page-main">
      <section className="wrap page-hero">
        <p className="eyebrow">Alpha features</p>
        <h1 className="page-title">Everything you need to keep photos at home.</h1>
        <p className="page-lede">
          Host a private photo library for your household on one Linux server. See what’s
          available today in the current Alpha.
        </p>
        <div className="page-actions">
          <span className="release-pill">
            <i aria-hidden="true" /> Available · v0.1.0-alpha
          </span>
          <a className="text-link" href={DOCS.quickstart}>
            Set up the Alpha <ArrowRight />
          </a>
        </div>
      </section>

      <section className="wrap feature-list" aria-label="Alpha features">
        {rows.map((feature, index) => (
          <article
            className={`feature-row${index % 2 === 1 ? ' feature-row--flip' : ''}`}
            id={feature.id}
            key={feature.id}
          >
            <div className="feature-copy">
              <span className="feature-index">{String(index + 1).padStart(2, '0')}</span>
              <h2>{feature.title}</h2>
              <p>{feature.detail}</p>
            </div>
            <div className="feature-visual">
              <FeaturePreview variant={feature.preview} />
            </div>
          </article>
        ))}
      </section>

      <section className="wrap" aria-labelledby="storage-title">
        <div className="storage-band">
          <div className="storage-copy">
            <span className="storage-icon">
              <HardDrive size={26} />
            </span>
            <p className="eyebrow">Built for safety</p>
            <h2 id="storage-title">{features[3].title}</h2>
            <p>{features[3].detail}</p>
            <a className="text-link" href={DOCS.security}>
              Read about storage and access <ArrowRight />
            </a>
          </div>
          <div className="feature-visual">
            <FeaturePreview variant="storage" />
          </div>
        </div>
      </section>

      <section className="wrap" aria-labelledby="next-title">
        <div className="next-band">
          <div>
            <p className="eyebrow">Coming next</p>
            <h2 id="next-title">What’s planned next.</h2>
            <p className="page-lede">
              Video, albums, background cleanup, and phone backups are on the roadmap.
            </p>
          </div>
          <div className="page-actions">
            <Link className="button primary" to="/roadmap/">
              View the roadmap <ArrowRight />
            </Link>
            <a className="button ghost" href={GITHUB_URL} target="_blank" rel="noreferrer">
              Follow on GitHub
            </a>
          </div>
        </div>
      </section>
    </main>
  );
}
