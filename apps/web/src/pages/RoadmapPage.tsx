import { useState } from 'react';
import { ArrowRight, ChevronDown } from '../components/ui/Icons';
import { DEMO_URL, DOCS } from '../data/links';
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
        <p className="roadmap-lede">
          Track what is live in Alpha today and what we are building toward v1.0.
        </p>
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
                      <p className="roadmap-kicker">{phase.version}</p>
                      <h2>{phase.name}</h2>
                      <p className="roadmap-subtitle">{phase.subtitle}</p>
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
                          <b>{item.title}:</b> {item.detail}
                        </li>
                      ))}
                    </ul>
                    {phase.released && (
                      <div className="roadmap-card-actions">
                        <a className="text-link" href={DEMO_URL} target="_blank" rel="noreferrer">
                          Try the live demo <ArrowRight />
                        </a>
                        <a
                          className="text-link"
                          href={DOCS.quickstart}
                          target="_blank"
                          rel="noreferrer"
                        >
                          Read the quickstart <ArrowRight />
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
      </section>
    </main>
  );
}
