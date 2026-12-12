import type { APIRoute } from 'astro';
import { docsLlms } from '@/lib/source';

export const prerender = true;

/** Markdown index of the docs tree, for LLM tools and `llms.txt` readers. */
export const GET: APIRoute = async () =>
  (await docsLlms.serve('/llms.txt')) ?? new Response(null, { status: 404 });
