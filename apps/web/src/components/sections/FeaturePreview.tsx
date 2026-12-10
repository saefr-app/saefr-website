import type { ReactNode } from 'react';
import { Check, HardDrive, Lock, Upload } from '../ui/Icons';

export type PreviewVariant = 'gallery' | 'upload' | 'trash' | 'users' | 'storage';

const library = ['forest', 'alpine', 'coast', 'cafe', 'family', 'dusk'];

function Window({
  caption,
  badge,
  children,
}: {
  caption: string;
  badge: string;
  children: ReactNode;
}) {
  return (
    <div className="preview-window" aria-hidden="true">
      <div className="preview-bar">
        <span className="preview-dots">
          <span />
          <span />
          <span />
        </span>
        <span className="preview-caption">{caption}</span>
        <span className="preview-badge">{badge}</span>
      </div>
      <div className="preview-body">{children}</div>
    </div>
  );
}

export default function FeaturePreview({ variant }: { variant: PreviewVariant }) {
  if (variant === 'gallery') {
    return (
      <Window caption="Library" badge="248 photos">
        <div className="preview-grid">
          {library.map((name) => (
            <img key={name} src={`/previews/${name}.webp`} alt="" loading="lazy" />
          ))}
        </div>
        <div className="preview-foot">
          <span className="preview-chip">
            <Check size={14} /> Originals kept
          </span>
          <span className="preview-meta">JPEG · PNG · WebP</span>
        </div>
      </Window>
    );
  }

  if (variant === 'upload') {
    return (
      <Window caption="Upload photos" badge="20 MiB / file">
        <div className="preview-dropzone">
          <span className="preview-drop-icon">
            <Upload size={22} />
          </span>
          <strong>Drop photos here</strong>
          <span>or choose files from your browser</span>
        </div>
        <div className="preview-upload-row">
          <span className="preview-thumb">
            <img src="/previews/hike.webp" alt="" loading="lazy" />
          </span>
          <span className="preview-thumb">
            <img src="/previews/table.webp" alt="" loading="lazy" />
          </span>
          <span className="preview-upload-info">
            <span className="preview-upload-label">Uploading 3 of 4</span>
            <span className="preview-track">
              <span style={{ width: '78%' }} />
            </span>
          </span>
        </div>
      </Window>
    );
  }

  if (variant === 'trash') {
    return (
      <Window caption="Trash" badge="2 items">
        <div className="preview-grid preview-grid--four">
          <span className="preview-tile">
            <img src="/previews/coast.webp" alt="" loading="lazy" />
          </span>
          <span className="preview-tile is-trashed">
            <img src="/previews/dog.webp" alt="" loading="lazy" />
            <span className="preview-tile-chip">In Trash</span>
          </span>
          <span className="preview-tile">
            <img src="/previews/cafe.webp" alt="" loading="lazy" />
          </span>
          <span className="preview-tile">
            <img src="/previews/alpine.webp" alt="" loading="lazy" />
          </span>
        </div>
        <div className="preview-foot">
          <span className="preview-chip preview-chip--solid">Restore</span>
          <span className="preview-chip preview-chip--quiet">Delete forever</span>
          <span className="preview-meta">Receipts recorded</span>
        </div>
      </Window>
    );
  }

  if (variant === 'users') {
    return (
      <Window caption="Household accounts" badge="3 members">
        <ul className="preview-accounts">
          {[
            { initials: 'AM', name: 'Avery', meta: 'Private library · 1,204 photos' },
            { initials: 'JS', name: 'Jordan', meta: 'Private library · 486 photos' },
            { initials: 'RK', name: 'Rae', meta: 'Private library · 933 photos' },
          ].map((account) => (
            <li key={account.initials}>
              <span className="preview-avatar">{account.initials}</span>
              <span className="preview-account-copy">
                <strong>{account.name}</strong>
                <span>{account.meta}</span>
              </span>
              <Lock size={16} />
            </li>
          ))}
        </ul>
      </Window>
    );
  }

  return (
    <Window caption="Storage" badge="ext4">
      <div className="preview-drive">
        <span className="preview-drive-icon">
          <HardDrive size={26} />
        </span>
        <span className="preview-drive-copy">
          <strong>/srv/photos</strong>
          <span>ext4 · verified before every write</span>
        </span>
        <span className="preview-drive-state">
          <Check size={15} /> Ready
        </span>
      </div>
      <dl className="preview-stats">
        <div>
          <dt>Volume UUID</dt>
          <dd>9f2c…41ab</dd>
        </div>
        <div>
          <dt>Free space</dt>
          <dd>182 GB</dd>
        </div>
        <div>
          <dt>Filesystem</dt>
          <dd>ext4</dd>
        </div>
      </dl>
    </Window>
  );
}
