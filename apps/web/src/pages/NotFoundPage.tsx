import { Link } from 'react-router-dom';
import { ArrowRight } from '../components/ui/Icons';
import { useSeo } from '../lib/seo';

export default function NotFoundPage() {
  useSeo({
    title: 'Page not found — Saefr Photos',
    description: 'Find your way back to the Saefr Photos homepage.',
  });

  return (
    <main id="main-content" tabIndex={-1} className="page-main">
      <section className="wrap page-hero notfound">
        <p className="eyebrow">404</p>
        <h1 className="page-title">Page not found.</h1>
        <p className="page-lede">
          That link may have moved. Head back to the homepage, or jump into the docs.
        </p>
        <div className="page-actions">
          <Link className="button primary" to="/">
            Back to Saefr Photos <ArrowRight />
          </Link>
          <Link className="button ghost" to="/features/">
            See the features
          </Link>
        </div>
      </section>
    </main>
  );
}
