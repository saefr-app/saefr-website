import { Suspense, lazy, useEffect, useRef, useState } from 'react';

const Lanyard3D = lazy(() => import('./Lanyard'));

const CARD_WIDTH = 1024;
const CARD_HEIGHT = Math.round((CARD_WIDTH * 1.6) / 2.25);
const DISPLAY_FONT = '"Figtree Variable", "Figtree", ui-sans-serif, system-ui, sans-serif';
const INK = '#141412';
const CARD_PAPER = '#fbf9f2';

interface CardFaces {
  front: string;
  back: string;
}

function setFont(ctx: CanvasRenderingContext2D, weight: number, size: number, spacing: string) {
  ctx.font = `${weight} ${size}px ${DISPLAY_FONT}`;
  (ctx as CanvasRenderingContext2D & { letterSpacing: string }).letterSpacing = spacing;
}

/** Front face: the badge label, drawn with the same Figtree face as the site. */
function drawFront(label: string): string {
  const canvas = document.createElement('canvas');
  canvas.width = CARD_WIDTH;
  canvas.height = CARD_HEIGHT;
  const ctx = canvas.getContext('2d');
  if (!ctx) return '';

  ctx.fillStyle = CARD_PAPER;
  ctx.fillRect(0, 0, CARD_WIDTH, CARD_HEIGHT);

  let size = 168;
  setFont(ctx, 900, size, '-0.045em');
  while (ctx.measureText(label).width > CARD_WIDTH * 0.8 && size > 48) {
    size -= 4;
    setFont(ctx, 900, size, '-0.045em');
  }

  ctx.fillStyle = INK;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, CARD_WIDTH / 2, CARD_HEIGHT / 2 + 6);

  return canvas.toDataURL('image/png');
}

/** Both faces carry the same label, so the tag reads correctly when flipped. */
function useCardFaces(label: string): CardFaces | null {
  const [faces, setFaces] = useState<CardFaces | null>(null);

  useEffect(() => {
    let cancelled = false;

    const build = () => {
      if (cancelled) return;
      const face = drawFront(label);
      setFaces({ front: face, back: face });
    };

    const fonts = document.fonts;
    if (fonts?.load) {
      fonts
        .load(`900 168px ${DISPLAY_FONT}`)
        .then(() => fonts.ready)
        .then(build)
        .catch(build);
    } else {
      build();
    }

    return () => {
      cancelled = true;
    };
  }, [label]);

  return faces;
}

function canUseWebGL() {
  try {
    const canvas = document.createElement('canvas');
    return Boolean(canvas.getContext('webgl2') ?? canvas.getContext('webgl'));
  } catch {
    return false;
  }
}

function useReducedMotion() {
  const [reduced, setReduced] = useState(
    () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false,
  );

  useEffect(() => {
    const query = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    if (!query) return;
    const update = () => setReduced(query.matches);
    update();
    query.addEventListener('change', update);
    return () => query.removeEventListener('change', update);
  }, []);

  return reduced;
}

function useInView<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    if (!('IntersectionObserver' in window)) {
      setInView(true);
      return;
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        setInView(true);
        observer.disconnect();
      },
      { rootMargin: '320px' },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  return { ref, inView };
}

/** Static HTML/SVG badge used for reduced motion, unsupported WebGL and lazy loading. */
function StaticTag({ label }: { label: string }) {
  return (
    <div className="cta-fallback" aria-hidden="true">
      <svg className="lanyard-cord" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
        <path d="M50 0 C 44 34, 34 64, 30 96" vectorEffect="non-scaling-stroke" />
        <path d="M50 0 C 56 34, 66 64, 70 96" vectorEffect="non-scaling-stroke" />
      </svg>
      <span className="lanyard-clip lanyard-clip--left" aria-hidden="true" />
      <span className="lanyard-clip lanyard-clip--right" aria-hidden="true" />
      <p className="cta-chip">{label}</p>
    </div>
  );
}

interface LanyardTagProps {
  label: string;
  side?: 'left' | 'center' | 'right';
}

/**
 * React Bits' Lanyard badge: a canvas/WebGL badge with real strap physics.
 * Drag, throw or click the card to flip it. Deferred until the CTA is near the
 * viewport; reduced motion and WebGL failures fall back to the static badge.
 */
export default function LanyardTag({ label, side = 'center' }: LanyardTagProps) {
  const faces = useCardFaces(label);
  const reduced = useReducedMotion();
  const supported = useRef(canUseWebGL()).current;
  const { ref, inView } = useInView<HTMLDivElement>();
  const show3D = supported && !reduced && inView && Boolean(faces);

  return (
    <div className={`cta-lanyard${show3D ? ' is-3d' : ''}`} data-side={side} ref={ref}>
      <span className="sr-only">{label}</span>
      {show3D && faces ? (
        <Suspense fallback={<StaticTag label={label} />}>
          <Lanyard3D
            frontImage={faces.front}
            backImage={faces.back}
            orientation="landscape"
            cardColor={CARD_PAPER}
            finish="matte"
            cornerRadius={0.28}
            size={0.55}
            fit={0.42}
            anchor={side}
            strapLength={0.5}
            strapColor="#3b3e42"
            strapWidth={0.6}
            metal="silver"
            gravity={1}
            damping={0.62}
            elasticity={0.45}
            breeze={0.24}
            interactive
            intro={false}
            className="cta-lanyard-3d"
          />
        </Suspense>
      ) : (
        <StaticTag label={label} />
      )}
    </div>
  );
}
