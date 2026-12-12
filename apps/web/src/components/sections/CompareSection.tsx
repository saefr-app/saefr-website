import type { CSSProperties } from 'react';
import { LOCK_PATH, LOCK_RECT, prints, vault } from '../../data/landing';

export default function CompareSection() {
  return (
    <section className="compare-section" data-compare-section aria-labelledby="compare-title">
      <div className="wrap">
        <div className="compare-head">
          <h2 id="compare-title">Store your photo library on your own devices.</h2>
        </div>
        <div className="compare-grid">
          <div className="compare-panel">
            <div className="compare-art" data-compare="left">
              <div className="left-stage" aria-hidden="true">
                <span className="scene-halo" />
                <img className="left-cloud" src="/landing/cloud.webp" alt="" />
                <span className="print-stack" data-print-stack>
                  <span className="print-pile">
                    {prints.map((photo, i) => (
                      <span
                        className="photo-print"
                        key={photo}
                        style={{ '--i': i, zIndex: i + 1 } as CSSProperties}
                      >
                        <img src={`/landing/${photo}.webp`} alt="" />
                      </span>
                    ))}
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
                  <img src="/landing/lens.webp" alt="" />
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
                <img className="archive-art" data-archive-art src="/landing/archive.webp" width={1448} height={1086} alt="" />
                <div className="vault-plane" data-vault-plane>
                  <div className="vault-grid">
                    {vault.map((column, columnIndex) => (
                      <div className="vault-col" key={columnIndex}>
                        {column.map((photo) => (
                          <span className="vault-thumb" key={photo}>
                            <img src={`/landing/${photo}.webp`} alt="" loading="lazy" />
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
