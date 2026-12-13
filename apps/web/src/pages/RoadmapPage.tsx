import { IconPointFilled } from '@tabler/icons-react';
import { useState } from 'react';
import { ChevronDown, ExternalLink } from '../components/ui/Icons';
import { DEMO_URL, DISCUSSIONS_URL, DOCS, GITHUB_PATH } from '../data/links';
import { roadmapPhases } from '../data/roadmap';
import { useSeo } from '../lib/seo';

export default function RoadmapPage() {
  useSeo({
    title: 'Roadmap — Saefr Photos',
    description:
      'Track what is live in the Saefr Photos Alpha today and what is planned for Beta and v1.0.',
  });

  // The current release starts open; planned milestones stay compact until the
  // reader asks for the full detail list.
  const [openIds, setOpenIds] = useState<Set<string>>(() => new Set(['alpha']));

  const toggle = (id: string) => {
    setOpenIds((ids) => {
      const next = new Set(ids);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  return (
    <main id="main-content" tabIndex={-1} className="page-main roadmap-page">
      <section className="wrap roadmap-hero">
        <h1 className="roadmap-title">Roadmap</h1>
        <p className="roadmap-lede">What&apos;s live today, and what&apos;s coming next.</p>
      </section>

      <section className="wrap" aria-label="Product milestones">
        <ol className="roadmap-timeline">
          {roadmapPhases.map((phase) => {
            const isOpen = openIds.has(phase.id);
            return (
              <li
                className={`roadmap-entry${phase.released ? ' is-current' : ''}`}
                id={phase.id}
                key={phase.id}
              >
                <span className="roadmap-period">
                  <span>{phase.period}</span>
                </span>
                <article className="roadmap-card">
                  <header className="roadmap-card-head">
                    <div>
                      <h2>{phase.name}</h2>
                      <p className="roadmap-version">{phase.version}</p>
                    </div>
                    <div className="roadmap-card-tools">
                      <span className={`roadmap-status${phase.released ? ' is-current' : ''}`}>
                        {phase.status}
                      </span>
                      <button
                        className="roadmap-toggle"
                        type="button"
                        aria-expanded={isOpen}
                        aria-controls={`${phase.id}-details`}
                        onClick={() => toggle(phase.id)}
                      >
                        <span className="sr-only">
                          {isOpen ? 'Hide' : 'Show'} {phase.name} details
                        </span>
                        <ChevronDown />
                      </button>
                    </div>
                  </header>
                  <p className="roadmap-summary">{phase.summary}</p>
                  <div className="roadmap-details" id={`${phase.id}-details`} hidden={!isOpen}>
                    <ul className="roadmap-points">
                      {phase.items.map((item) => (
                        <li key={item.title}>
                          <IconPointFilled
                            className="roadmap-point-dot"
                            size={14}
                            aria-hidden="true"
                          />
                          <span>
                            <b>{item.title}:</b> {item.detail}
                          </span>
                        </li>
                      ))}
                    </ul>
                    {phase.released && (
                      <div className="roadmap-card-actions">
                        <a className="text-link" href={DEMO_URL} target="_blank" rel="noreferrer">
                          Try Demo <ExternalLink />
                        </a>
                        <a
                          className="text-link"
                          href={DOCS.quickstart}
                          target="_blank"
                          rel="noreferrer"
                        >
                          Read the quickstart <ExternalLink />
                        </a>
                      </div>
                    )}
                  </div>
                </article>
              </li>
            );
          })}
        </ol>

        <p className="roadmap-note">
          The order and scope of future milestones may change with testing and community
          feedback.
        </p>

        <div className="roadmap-cta">
          <p className="roadmap-cta-title">Want to help shape what comes next?</p>
          <div className="roadmap-cta-actions">
            <a className="button neutral" href={DOCS.contributing} target="_blank" rel="noreferrer">
              <svg viewBox="0 0 24 24" width={17} height={17} fill="currentColor" aria-hidden="true">
                <path d={GITHUB_PATH} />
              </svg>
              Contribute
            </a>
            <a className="button ghost" href={DISCUSSIONS_URL} target="_blank" rel="noreferrer">
              Join the Discussion
            </a>
          </div>
        </div>
      </section>
    </main>
  );
}
