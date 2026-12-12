import { Fragment } from 'react';
import { DEMO_URL, DOCS } from '../../data/links';
import { inbox } from '../../data/landing';
import { ExternalLink } from '../ui/Icons';

const ringStyle = (left: number) => ({
  left: `${left}%`,
  top: '47.034%',
  width: '29.598%',
  height: '14.465%',
  borderRadius: '2%',
});

export default function HeroSection() {
  return (
    <section className="hero-track" data-hero-track aria-labelledby="hero-title">
      <div className="hero-stage">
        <div className="hero-copy" data-hero-copy>
          <h1 className="hero-title" id="hero-title">
            Saefr <span className="thin">Photos</span>
          </h1>
          <p className="hero-sub">
            <span>Self-hosted photo gallery, built for privacy.</span>
            <span>Fast, open-source, and completely yours.</span>
          </p>
          <div className="hero-actions">
            <a className="button primary" href={DOCS.quickstart} target="_blank" rel="noreferrer">
              Quick Install
            </a>
            <a className="button ghost" href={DEMO_URL} target="_blank" rel="noreferrer">
              Try Demo
              <ExternalLink />
            </a>
          </div>
        </div>

        <div className="hero-devices" data-devices>
          <svg className="beam" data-beam aria-hidden="true" focusable="false">
            <path className="beam-path" data-beam-route d="" />
            <path className="beam-path" data-beam-return d="" />
            <g className="glyph-stream" data-glyph-stream="a" data-lane="a" aria-hidden="true" />
            <g className="glyph-stream" data-glyph-stream="b" data-lane="b" aria-hidden="true" />
          </svg>

          <div className="phone" data-phone>
            <div className="device-wrap">
              <img
                className="device-image"
                src="/landing/phone-dark.webp"
                width={560}
                height={1146}
                alt="Saefr Photos mobile app on an iPhone, showing a photo library"
              />
              <img
                className="device-image device-image--light"
                src="/landing/phone-light.webp"
                width={560}
                height={1146}
                alt=""
                aria-hidden="true"
              />
              <span className="phone-header-patch" aria-hidden="true" />
              <span className="gallery-overlay" aria-hidden="true">
                <span className="tx-source" data-ring="phone:0" style={ringStyle(5.12)} />
                <span className="tx-source" data-ring="phone:1" style={ringStyle(35.322)} />
                <span className="tx-source" data-ring="phone:2" style={ringStyle(65.524)} />
              </span>
              <span className="backup-control" data-backup aria-hidden="true">
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={1.9}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  focusable="false"
                >
                  <path d="M12 16V4" />
                  <path d="m7.5 8.5 4.5-4.5 4.5 4.5" />
                  <path d="M4.5 15.5v2.2a2.3 2.3 0 0 0 2.3 2.3h10.4a2.3 2.3 0 0 0 2.3-2.3v-2.2" />
                </svg>
                <span data-backup-label>Backup</span>
                <span className="backup-bar" aria-hidden="true" />
              </span>
              <div className="phone-hud" data-phone-hud aria-hidden="true">
                <span className="phone-hud-title">
                  <span className="hud-dot" />
                  <span data-phone-hud-title>Backing up photos</span>
                </span>
                <span className="phone-hud-foot">
                  <span className="phone-hud-track">
                    <span className="phone-hud-fill" data-phone-hud-fill />
                  </span>
                  <span className="phone-hud-count" data-phone-hud-count>
                    0 / 3
                  </span>
                </span>
              </div>
            </div>
          </div>

          <div className="laptop" data-laptop>
            <div className="device-wrap">
              <img
                className="device-image"
                src="/landing/laptop-dark.webp"
                width={1300}
                height={880}
                alt="Saefr Photos desktop app on a laptop, showing a photo gallery"
              />
              <img
                className="device-image device-image--light"
                src="/landing/laptop-light.webp"
                width={1300}
                height={880}
                alt=""
                aria-hidden="true"
              />
              <span className="gallery-overlay" aria-hidden="true">
                {inbox.map((item, i) => {
                  const style = {
                    left: `${35.64 + i * 13.902}%`,
                    top: '44.95%',
                    width: '13.754%',
                    height: '20.348%',
                    borderRadius: '1%',
                  };
                  return (
                    <Fragment key={item.photo}>
                      <span className="gallery-slot" data-slot={i} style={style}>
                        <img src={`/landing/${item.photo}.webp`} alt="" draggable="false" />
                      </span>
                      <span className="tx-source" data-ring={`laptop:${i}`} style={style} />
                    </Fragment>
                  );
                })}
              </span>

              <div className="laptop-hud" data-laptop-hud data-state="processing" aria-hidden="true">
                <div className="hud-head">
                  <span className="hud-title">
                    <span className="hud-dot" />
                    <span data-hud-status>Extracting EXIF metadata</span>
                  </span>
                </div>
                <div className="hud-queue">
                  {inbox.map((item, i) => (
                    <span className="hud-cell" data-hud-cell={i} key={item.photo}>
                      <img className="hud-dither" src={`/landing/${item.dither}.png`} alt="" draggable="false" />
                      <img className="hud-colour" src={`/landing/${item.photo}.webp`} alt="" draggable="false" />
                    </span>
                  ))}
                </div>
                <div className="hud-foot">
                  <span className="hud-note">On-device processing</span>
                  <span className="hud-meter">
                    <span data-hud-meter />
                  </span>
                  <span className="hud-count" data-hud-count>
                    0 / 3
                  </span>
                </div>
              </div>
            </div>
          </div>

          <svg className="beam-traveller" data-traveller-layer aria-hidden="true" focusable="false">
            <defs>
              <clipPath id="saefr-traveller-clip">
                <rect data-traveller-clip x="-19.71" y="-19.71" width="39.42" height="39.42" rx="4.18" />
              </clipPath>
            </defs>
            {inbox.map((item, i) => (
              <g className="traveller-body" data-traveller={i} style={{ display: 'none' }} key={item.photo}>
                <rect
                  className="traveller-plate"
                  data-traveller-plate
                  x="-22"
                  y="-22"
                  width="44"
                  height="44"
                  rx="6.82"
                />
                <image
                  data-traveller-photo
                  href={`/landing/${item.photo}.webp`}
                  x="-19.71"
                  y="-19.71"
                  width="39.42"
                  height="39.42"
                  preserveAspectRatio="xMidYMid slice"
                  clipPath="url(#saefr-traveller-clip)"
                />
              </g>
            ))}
          </svg>
        </div>
      </div>
    </section>
  );
}
