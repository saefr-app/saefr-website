import roadmap from './roadmap.json';

export interface RoadmapPoint {
  title: string;
  detail: string;
}

export interface RoadmapPhase {
  id: string;
  name: string;
  period: string;
  version: string;
  status: string;
  released: boolean;
  summary: string;
  items: RoadmapPoint[];
}

// AUTO-GENERATED source: roadmap.json is synced from saefr-app/saefr-photos
// by `npm run sync:docs` (scripts/sync-from-photos.mjs). Do not edit the JSON
// by hand; edit docs/roadmap.json in saefr-photos instead.
export const roadmapPhases: RoadmapPhase[] = roadmap.phases;
