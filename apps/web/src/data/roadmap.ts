export interface RoadmapPoint {
  title: string;
  detail: string;
}

export interface RoadmapPhase {
  id: string;
  name: string;
  subtitle: string;
  period: string;
  version: string;
  status: string;
  released: boolean;
  summary: string;
  items: RoadmapPoint[];
}

export const roadmapPhases: RoadmapPhase[] = [
  {
    id: 'alpha',
    name: 'Saefr Photos Alpha',
    subtitle: 'Core Self-Hosted Gallery',
    period: 'Dec 2026',
    version: 'v0.1.0-alpha',
    status: 'Current Release',
    released: true,
    summary:
      'The complete self-hosted foundation: reliable media processing, rich EXIF metadata, fast timeline layouts, bulk Trash workflows, and strict owner-scoped security.',
    items: [
      {
        title: 'Media ingestion & processing',
        detail:
          'Storage-first photo uploads with background WebP thumbnail and display generation plus automatic orphan file cleanup.',
      },
      {
        title: 'EXIF & metadata extraction',
        detail:
          'Automatic parsing of capture date, dimensions, file size, camera make/model, lens, focal length, aperture, shutter speed, and ISO.',
      },
      {
        title: 'Timeline, Mosaic & Grid layouts',
        detail:
          'Chronological browsing with Justified Mosaic and uniform Grid views, adjustable photos-per-row density, Day/Week/Month/Year grouping, and a right-edge timeline scrubber.',
      },
      {
        title: 'Lightbox & metadata drawer',
        detail:
          'Dark-locked full-screen photo viewer with keyboard shortcuts and a slide-over EXIF inspector.',
      },
      {
        title: 'Multi-select & Trash recovery',
        detail:
          'Multi-photo selection (with Shift + Click ranges) supporting bulk Move to Trash, Undo, Restore, and Permanent Delete via atomic batch endpoints.',
      },
      {
        title: 'Security & account controls',
        detail:
          'Session cookie auth, Origin/CSRF protection, strict owner-scoped asset isolation, and Account/Administration settings.',
      },
      {
        title: 'Themes & responsive UI',
        detail:
          'Device-saved Auto, Light, and Dark modes inside a clean, mobile-friendly workspace shell.',
      },
      {
        title: 'Self-hosted stack & live demo',
        detail:
          'Built on TypeScript, PostgreSQL, Redis, and BullMQ, with an interactive public preview at demo.saefr.app.',
      },
    ],
  },
  {
    id: 'beta',
    name: 'Saefr Photos Beta',
    subtitle: 'Video & Everyday Organisation',
    period: 'Coming 2027',
    version: 'v0.2.0-beta',
    status: 'Planned',
    released: false,
    summary:
      'Video, background processing, and richer organisation so a real household library can run entirely on its own hardware.',
    items: [
      {
        title: 'Video library',
        detail: 'Video uploads with generated thumbnails and in-browser playback.',
      },
      {
        title: 'Background processing',
        detail: 'Background media processing and automatic Trash expiry.',
      },
      {
        title: 'Metadata & discovery',
        detail: 'EXIF capture-date timeline, albums, favorites, and library search.',
      },
      {
        title: 'One-command deploy',
        detail:
          'Full-app Docker Compose deployment, published images, and guided setup for new self-hosters.',
      },
      {
        title: 'Storage flexibility',
        detail: 'More Linux filesystems and support for external library mounts.',
      },
    ],
  },
  {
    id: 'v1',
    name: 'Saefr Photos v1.0',
    subtitle: 'Everywhere You Are',
    period: 'Coming 2027+',
    version: 'v1.0.0',
    status: 'Planned',
    released: false,
    summary:
      'Native apps, pro formats, and sharing that make Saefr Photos a complete replacement for cloud photo services.',
    items: [
      {
        title: 'Native mobile apps',
        detail: 'iOS and Android apps with automatic camera-roll backup.',
      },
      {
        title: 'Professional formats',
        detail: 'HEIC, RAW, and Live Photos support.',
      },
      {
        title: 'Sharing',
        detail: 'Private shared albums and household sharing.',
      },
      {
        title: 'Local intelligence',
        detail: 'Opt-in local search and face grouping that never leaves your hardware.',
      },
      {
        title: 'Backup & migration',
        detail: 'Production backup, restore, and migration workflows.',
      },
    ],
  },
];
