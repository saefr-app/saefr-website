import type { APIRoute } from 'astro';
import { createFromSource } from 'fumadocs-core/search/server';
import { source } from '@/lib/source';

const server = createFromSource(source, {
  // https://docs.orama.com/docs/orama-js/supported-languages
  language: 'english',
});

// Endpoint lives at /api/search.json: a plain static file avoids the
// trailing-slash redirect that `/api/search` would hit on this site.
export const GET: APIRoute = () => server.staticGET();
