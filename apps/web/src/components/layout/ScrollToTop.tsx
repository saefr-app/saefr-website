import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

/**
 * Router scroll restoration. New routes start at the top; hash targets (like
 * `/#download`) are scrolled into view once the target has rendered.
 */
export default function ScrollToTop() {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    if (hash) {
      const target = document.querySelector(hash);
      if (target) {
        target.scrollIntoView({ block: 'start' });
        return;
      }
    }
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, [pathname, hash]);

  return null;
}
