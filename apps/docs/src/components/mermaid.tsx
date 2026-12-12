import { useEffect, useRef, useState } from 'react';

let diagramCount = 0;

interface MermaidProps {
  /** The Mermaid source, produced from a ```mermaid fenced block. */
  chart: string;
}

/**
 * Renders a Mermaid diagram in the browser, so the docs build stays static and
 * the diagram follows the Fumadocs light/dark theme.
 */
export function Mermaid({ chart }: MermaidProps) {
  const [svg, setSvg] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const idRef = useRef<string>(`fd-mermaid-${++diagramCount}`);

  useEffect(() => {
    let cancelled = false;

    const render = async () => {
      try {
        const { default: mermaid } = await import('mermaid');
        const dark = document.documentElement.classList.contains('dark');

        mermaid.initialize({
          startOnLoad: false,
          securityLevel: 'strict',
          theme: dark ? 'dark' : 'neutral',
          fontFamily: 'inherit',
        });

        const { svg: rendered } = await mermaid.render(`${idRef.current}-${Date.now()}`, chart);
        if (cancelled) return;
        setSvg(rendered);
        setError(null);
      } catch (cause) {
        if (cancelled) return;
        setError(cause instanceof Error ? cause.message : 'Unable to render this diagram.');
      }
    };

    void render();

    // next-themes toggles `class="dark"`, so re-render when the theme changes.
    const observer = new MutationObserver(() => void render());
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });

    return () => {
      cancelled = true;
      observer.disconnect();
    };
  }, [chart]);

  return (
    <figure className="fd-mermaid" data-state={svg ? 'ready' : 'loading'}>
      {error ? (
        <p className="fd-mermaid-error" role="alert">
          Diagram unavailable: {error}
        </p>
      ) : null}
      {svg ? (
        <div className="fd-mermaid-svg" dangerouslySetInnerHTML={{ __html: svg }} />
      ) : (
        <pre className="fd-mermaid-source">
          <code>{chart}</code>
        </pre>
      )}
    </figure>
  );
}
