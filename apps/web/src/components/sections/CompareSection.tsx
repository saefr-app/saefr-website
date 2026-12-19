import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { LOCK_PATH, LOCK_RECT, cloudPrint, vault } from '../../data/landing';

/* Comparison art sits below the fold: every image carries its real intrinsic
   size, reserves its CSS frame, and offers a half-size candidate for phones
   and standard density displays. */
const showcaseSrcSet = (file: string, fullWidth: number) =>
  `/landing/${file}-320.webp 320w, /landing/${file}.webp ${fullWidth}w`;

/* `sizes` mirrors the real comparison layout rather than a guessed vw: one
   column up to 760px (the grid caps at 26rem), then two columns inside the
   55rem grid with clamp(1rem, 3.2vw, 2.4rem) panel padding. Declaring the
   rendered width matters at 768-1024px on 2x tablets, where a vw guess picked
   the half-size candidate for artwork that actually renders ~40vw wide. */
const compareArtSizes = (fraction: number) =>
  `(max-width: 760px) calc(min(100vw - 2rem, 26rem) * ${fraction}), ` +
  `calc(((min(100vw - 40px, 55rem) - 2px) / 2 - 2 * clamp(1rem, 3.2vw, 2.4rem)) * ${fraction})`;

/* Native `loading="lazy"` still lets Chrome start these requests while they
   are hundreds of pixels outside the viewport, so the sources themselves are
   held until the section is within 250px of the viewport. Every image keeps
   its width/height attributes and its CSS frame reserves the space, so the
   deferred sources never shift layout. IntersectionObserver also covers deep
   links and fast scrolls (it intersects while the section is approaching);
   where it is unavailable the artwork loads at mount so nothing is missing. */
const APPROACH_MARGIN = '250px';

function useApproach<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  const [approaching, setApproaching] = useState(false);

  useEffect(() => {
    if (approaching) return;
    const el = ref.current;
    if (!el) return;
    if (typeof IntersectionObserver === 'undefined') {
      setApproaching(true);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries.some((entry) => entry.isIntersecting)) return;
        setApproaching(true);
        observer.disconnect();
      },
      { rootMargin: `${APPROACH_MARGIN} 0px` },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [approaching]);

  return [ref, approaching] as const;
}

export default function CompareSection() {
  const [sectionRef, artApproaching] = useApproach<HTMLElement>();
  const deferredSrc = (file: string, srcSet: string) => ({
    src: artApproaching ? `/landing/${file}.webp` : undefined,
    srcSet: artApproaching ? srcSet : undefined,
  });

  return (
    <section ref={sectionRef} className="compare-section" data-compare-section aria-labelledby="compare-title">
      <div className="wrap">
        <div className="compare-head">
          <h2 id="compare-title">Store your photo library on your own devices.</h2>
        </div>
        <div className="compare-grid">
          <div className="compare-panel">
            <div className="compare-art" data-compare="left">
              <div className="left-stage" aria-hidden="true">
                <span className="scene-halo" />
                <img
                  className="left-cloud"
                  {...deferredSrc('cloud', '/landing/cloud-450.webp 450w, /landing/cloud.webp 900w')}
                  sizes={compareArtSizes(0.98)}
                  width={900}
                  height={600}
                  loading="lazy"
                  decoding="async"
                  alt=""
                />
                <span className="print-stack" data-print-stack>
                  <span className="print-pile">
                    <span
                      className="photo-print"
                      style={{ '--i': 0, zIndex: 1 } as CSSProperties}
                    >
                      <img
                        {...deferredSrc(
                          cloudPrint,
                          `/landing/${cloudPrint}-320.webp 320w, /landing/${cloudPrint}.webp 720w`,
                        )}
                        sizes={compareArtSizes(0.25)}
                        width={720}
                        height={720}
                        loading="lazy"
                        decoding="async"
                        alt=""
                      />
                    </span>
                  </span>
                </span>
                <div className="left-lens" data-lens>
                  <span className="lens-aperture">
                    <span className="lens-lock" data-lens-lock>
                      <svg
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth={1.8}
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        aria-hidden="true"
                      >
                        <rect
                          x={LOCK_RECT.x}
                          y={LOCK_RECT.y}
                          width={LOCK_RECT.width}
                          height={LOCK_RECT.height}
                          rx={LOCK_RECT.rx}
                        />
                        <path d={LOCK_PATH} />
                      </svg>
                    </span>
                  </span>
                  <img
                    {...deferredSrc('lens', '/landing/lens-400.webp 400w, /landing/lens.webp 800w')}
                    sizes={compareArtSizes(0.72)}
                    width={800}
                    height={533}
                    loading="lazy"
                    decoding="async"
                    alt=""
                  />
                </div>
                <span className="compare-mark compare-mark--cross" aria-hidden="true">
                  <svg viewBox="0 0 64 64" fill="none" focusable="false">
                    <defs>
                      <linearGradient id="saefr-mark-face" x1="16" y1="10" x2="50" y2="56" gradientUnits="userSpaceOnUse">
                        <stop stopColor="#fffefb" />
                        <stop offset=".55" stopColor="#f8f5ee" />
                        <stop offset="1" stopColor="#e2ded4" />
                      </linearGradient>
                      <linearGradient id="saefr-mark-rim" x1="14" y1="12" x2="50" y2="54" gradientUnits="userSpaceOnUse">
                        <stop stopColor="#ffffff" />
                        <stop offset=".55" stopColor="#ffffff" stopOpacity=".16" />
                        <stop offset="1" stopColor="#141412" stopOpacity=".16" />
                      </linearGradient>
                    </defs>
                    <circle cx="32" cy="33.4" r="28" fill="#141412" fillOpacity=".14" />
                    <circle cx="32" cy="32" r="28" fill="url(#saefr-mark-face)" stroke="#141412" strokeOpacity=".12" strokeWidth={1.4} />
                    <circle cx="32" cy="32" r="26.1" fill="none" stroke="url(#saefr-mark-rim)" strokeWidth={1.7} />
                    <path
                      d="M23.5 23.5 40.5 40.5M40.5 23.5 23.5 40.5"
                      stroke="#141412"
                      strokeOpacity=".26"
                      strokeWidth={7.2}
                      strokeLinecap="round"
                      transform="translate(0 1.8)"
                    />
                    <path
                      d="M23.5 23.5 40.5 40.5M40.5 23.5 23.5 40.5"
                      stroke="#141412"
                      strokeWidth={6.8}
                      strokeLinecap="round"
                    />
                  </svg>
                </span>
              </div>
            </div>
            <div className="compare-label">
              <strong>Third-Party clouds</strong>
            </div>
          </div>

          <div className="compare-divider" aria-hidden="true" />

          <div className="compare-panel">
            <div className="compare-art" data-compare="right" data-vault-art>
              <div className="archive-frame" data-archive aria-hidden="true">
                <img
                  className="archive-art"
                  data-archive-art
                  {...deferredSrc('archive', '/landing/archive-450.webp 450w, /landing/archive.webp 900w')}
                  sizes={compareArtSizes(1)}
                  width={900}
                  height={675}
                  loading="lazy"
                  decoding="async"
                  alt=""
                />
                <div className="vault-plane" data-vault-plane>
                  <div className="vault-grid">
                    {vault.map((column, columnIndex) => (
                      <div className="vault-col" key={columnIndex}>
                        {column.map((photo) => (
                          <span className="vault-thumb" key={photo}>
                            <img
                              {...deferredSrc(photo, showcaseSrcSet(photo, 640))}
                              sizes={compareArtSizes(0.2)}
                              width={640}
                              height={640}
                              loading="lazy"
                              decoding="async"
                              alt=""
                            />
                          </span>
                        ))}
                      </div>
                    ))}
                  </div>
                  <span className="vault-shade" />
                </div>
                <span className="vault-lock" data-vault-lock>
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth={1.8}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <rect
                      x={LOCK_RECT.x}
                      y={LOCK_RECT.y}
                      width={LOCK_RECT.width}
                      height={LOCK_RECT.height}
                      rx={LOCK_RECT.rx}
                    />
                    <path d={LOCK_PATH} />
                  </svg>
                </span>
              </div>
              <span className="compare-mark compare-mark--tick" aria-hidden="true">
                <svg viewBox="0 0 64 64" fill="none" focusable="false">
                  <path
                    d="M18.4 33.2 27.5 42.3 45.8 21.6"
                    stroke="#fffefb"
                    strokeWidth={6.8}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </span>
            </div>
            <div className="compare-label">
              <strong>Your own devices</strong>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
