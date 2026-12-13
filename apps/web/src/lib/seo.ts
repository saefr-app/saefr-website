import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { SITE_URL } from '../data/links';

interface Seo {
  title: string;
  description: string;
}

/** Canonical production URL for a route, always with a trailing slash. */
export function canonicalUrl(pathname: string): string {
  const path = pathname.endsWith('/') ? pathname : `${pathname}/`;
  return `${SITE_URL}${path}`;
}

/** Keep the document title, description and canonical URL in sync per route. */
export function useSeo({ title, description }: Seo) {
  const { pathname } = useLocation();

  useEffect(() => {
    document.title = title;
    const url = canonicalUrl(pathname);

    let meta = document.querySelector<HTMLMetaElement>('meta[name="description"]');
    if (!meta) {
      meta = document.createElement('meta');
      meta.name = 'description';
      document.head.appendChild(meta);
    }
    meta.content = description;

    let canonical = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (!canonical) {
      canonical = document.createElement('link');
      canonical.rel = 'canonical';
      document.head.appendChild(canonical);
    }
    canonical.href = url;

    const setProperty = (property: string, content: string) => {
      const el = document.querySelector<HTMLMetaElement>(`meta[property="${property}"]`);
      el?.setAttribute('content', content);
    };
    setProperty('og:title', title);
    setProperty('og:description', description);
    setProperty('og:url', url);

    const setNamed = (name: string, content: string) => {
      const el = document.querySelector<HTMLMetaElement>(`meta[name="${name}"]`);
      el?.setAttribute('content', content);
    };
    setNamed('twitter:title', title);
    setNamed('twitter:description', description);
  }, [title, description, pathname]);
}
