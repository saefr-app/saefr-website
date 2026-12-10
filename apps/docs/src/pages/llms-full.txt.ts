import type { APIRoute } from 'astro';
import { docsLlms } from '@/lib/source';

export const prerender = true;

/** Every docs page as one Markdown document, for LLM tools. */
export const GET: APIRoute = async () =>
  (await docsLlms.serve('/llms-full.txt')) ?? new Response(null, { status: 404 });
