import type { APIRoute, GetStaticPaths } from 'astro';
import { docsLlms } from '@/lib/source';

export const prerender = true;

/**
 * Markdown copies of every docs page, e.g. `/01-overview/about.md`.
 * The index and full export live in `llms.txt.ts` and `llms-full.txt.ts`.
 */
export const getStaticPaths = (async () => {
  const paths: { params: { slug: string } }[] = [];
  for (const path of await docsLlms.files()) {
    if (!path.endsWith('.md')) continue;
    paths.push({ params: { slug: decodeURI(path.slice(1, -3)) } });
  }
  return paths;
}) satisfies GetStaticPaths;

export const GET: APIRoute = async ({ params }) =>
  (await docsLlms.serve(`/${params.slug}.md`)) ?? new Response(null, { status: 404 });
