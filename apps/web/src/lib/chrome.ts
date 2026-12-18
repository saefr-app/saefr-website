/**
 * Site chrome shared by every page: theme preference, the fixed header's
 * scrolled state, its measured height, and the footer year.
 *
 * The theme key matches the docs' next-themes storage (kept as `starlight-theme`
 * for continuity) so docs.saefr.app and saefr.app remember the same choice.
 *
 * `--site-header-height` is the shared contract for the fixed header. It is
 * published in px on the root element and kept in sync by ResizeObserver, so
 * `html { scroll-padding-top }` in `mobile-chrome.css` (plus any page-level
 * scroll-margin rules) follows the header as it wraps or text is enlarged.
 */

const THEME_KEY = 'starlight-theme';
type Theme = 'light' | 'dark';

const readTheme = (): Theme | null => {
  try {
    const value = localStorage.getItem(THEME_KEY);
    return value === 'light' || value === 'dark' ? value : null;
  } catch {
    return null;
  }
};

export function initChrome(): () => void {
  const root = document.documentElement;
  const mqDark = matchMedia('(prefers-color-scheme: dark)');
  const metaTheme = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]');
  const favicon = document.querySelector<HTMLLinkElement>('#site-favicon');
  const systemTheme = (): Theme => (mqDark.matches ? 'dark' : 'light');
  const header = document.querySelector<HTMLElement>('[data-header]');

  let disposed = false;
  let headerObserver: ResizeObserver | null = null;

  // Publish the rendered header height in px so the shared
  // `scroll-padding-top` contract follows wraps and enlarged text.
  const syncHeaderHeight = () => {
    if (disposed || !header) return;
    const height = Math.ceil(header.getBoundingClientRect().height);
    root.style.setProperty('--site-header-height', `${height}px`);
  };

  const applyTheme = (theme: Theme, persist: boolean) => {
    // Suppress transitions on painted mockup chrome for the frame the root
    // theme flips, then hand them back to the normal style rules.
    root.classList.add('theme-switching');
    root.dataset.theme = theme;
    const next = theme === 'dark' ? 'light' : 'dark';
    const label = `Switch to ${next} mode`;
    for (const button of document.querySelectorAll<HTMLButtonElement>('[data-theme-toggle]')) {
      button.setAttribute('aria-label', label);
      button.title = label;
    }
    metaTheme?.setAttribute('content', theme === 'dark' ? '#0c0d0e' : '#f7f7f4');
    favicon?.setAttribute('href', theme === 'dark' ? '/favicon-white.png' : '/favicon-black.png');
    if (persist) {
      try {
        localStorage.setItem(THEME_KEY, theme);
      } catch {
        /* storage can be unavailable in private modes */
      }
    }
    requestAnimationFrame(() => requestAnimationFrame(() => root.classList.remove('theme-switching')));
  };

  const initial = readTheme() ?? (root.dataset.theme === 'light' || root.dataset.theme === 'dark' ? (root.dataset.theme as Theme) : systemTheme());
  applyTheme(initial, false);

  const onClick = (event: MouseEvent) => {
    const target = event.target as Element | null;
    if (!target?.closest('[data-theme-toggle]')) return;
    applyTheme(document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark', true);
  };

  const onSystemTheme = () => {
    if (!readTheme()) applyTheme(systemTheme(), false);
  };

  const onScroll = () => {
    const header = document.querySelector<HTMLElement>('[data-header]');
    header?.classList.toggle('is-scrolled', scrollY > 14);
  };

  const setYear = () => {
    const year = String(new Date().getFullYear());
    for (const node of document.querySelectorAll<HTMLElement>('[data-year]')) {
      node.textContent = year;
    }
  };

  document.addEventListener('click', onClick);
  mqDark.addEventListener('change', onSystemTheme);
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();
  setYear();

  if (header) {
    syncHeaderHeight();
    if (typeof ResizeObserver !== 'undefined') {
      headerObserver = new ResizeObserver(syncHeaderHeight);
      headerObserver.observe(header);
    } else {
      addEventListener('resize', syncHeaderHeight, { passive: true });
    }
    // Web fonts change the header's wrapping width after they settle.
    document.fonts?.ready.then(syncHeaderHeight).catch(() => {});
  }

  return () => {
    disposed = true;
    document.removeEventListener('click', onClick);
    mqDark.removeEventListener('change', onSystemTheme);
    removeEventListener('scroll', onScroll);
    removeEventListener('resize', syncHeaderHeight);
    headerObserver?.disconnect();
  };
}
