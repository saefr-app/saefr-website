import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

/** Clear space kept between the fixed header and a hash target. */
const HEADER_GAP = 8;

/**
 * Align a hash target below the fixed header. The header is measured directly
 * (rather than read from `--site-header-height`) so first render is correct
 * even before `initChrome` has published the variable.
 */
function alignToHash(hash: string): boolean {
  let target: HTMLElement | null = null;
  try {
    target = document.querySelector<HTMLElement>(hash);
  } catch {
    return false;
  }
  if (!target) return false;
  const header = document.querySelector<HTMLElement>('[data-header]');
  const offset = Math.ceil(header?.getBoundingClientRect().height ?? 0) + HEADER_GAP;
  const top = window.scrollY + target.getBoundingClientRect().top - offset;
  window.scrollTo({ top: Math.max(0, top), behavior: 'instant' as ScrollBehavior });
  return true;
}

/**
 * Router scroll restoration. New routes start at the top; hash targets (like
 * `/#download`) are scrolled into view once the target has rendered.
 */
export default function ScrollToTop() {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    if (!hash) {
      window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
      return;
    }

    let cancelled = false;
    let frame = 0;
    const realign = () => {
      if (!cancelled) alignToHash(hash);
    };
    const cancel = () => {
      cancelled = true;
    };

    // Wait for the route to paint before measuring the target, then realign
    // once web fonts settle: a font swap can resize content above the target.
    frame = requestAnimationFrame(realign);
    document.fonts?.ready.then(realign).catch(() => {});

    // Never fight the reader if they start scrolling or navigating first.
    addEventListener('wheel', cancel, { passive: true, once: true });
    addEventListener('touchstart', cancel, { passive: true, once: true });
    addEventListener('keydown', cancel, { once: true });
    addEventListener('pointerdown', cancel, { once: true });

    return () => {
      cancelled = true;
      cancelAnimationFrame(frame);
      removeEventListener('wheel', cancel);
      removeEventListener('touchstart', cancel);
      removeEventListener('keydown', cancel);
      removeEventListener('pointerdown', cancel);
    };
  }, [pathname, hash]);

  return null;
}
