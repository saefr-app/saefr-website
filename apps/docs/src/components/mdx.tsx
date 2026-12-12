import defaultMdxComponents from 'fumadocs-ui/mdx';
import { DocsBody } from 'fumadocs-ui/layouts/spacious/page';
import type { MDXComponents } from 'mdx/types';
import { Mermaid } from './mermaid';

export function getMDXComponents(components?: MDXComponents) {
  return {
    ...defaultMdxComponents,
    // Turned from ```mermaid blocks by `remarkMdxMermaid()` in astro.config.mjs.
    Mermaid,
    ...components,
  } satisfies MDXComponents;
}

// For the Fumadocs integration, `wrapper` gives the content its prose styles.
export default getMDXComponents({ wrapper: DocsBody });
