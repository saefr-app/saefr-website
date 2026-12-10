import { getCollection } from 'astro:content';
import { llms, loader } from 'fumadocs-core/source';
import { toFumadocsSource } from '@fumadocs/astro/source';
import { docsRoute } from './shared';

export const source = loader({
  source: toFumadocsSource(await getCollection('docs'), await getCollection('meta')),
  baseUrl: docsRoute,
});

/**
 * Markdown exports for the "Copy Markdown" and "View as Markdown" controls,
 * served by `src/pages/[...slug].md.ts` as `/01-overview/about.md` (plus
 * `/llms.txt` and `/llms-full.txt`).
 */
export const docsLlms = llms(source, {
  renderPage: async (page) => `# ${page.data.title} (${page.url})

${await page.data.getText('processed')}`,
});
