/**
 * Site chrome shared by every page: theme preference, the fixed header's
 * scrolled state, and the footer year.
 *
 * The theme key matches the docs' next-themes storage (kept as `starlight-theme`
 * for continuity) so docs.saefr.app and saefr.app remember the same choice.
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
  const systemTheme = (): Theme => (mqDark.matches ? 'dark' : 'light');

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

  return () => {
    document.removeEventListener('click', onClick);
    mqDark.removeEventListener('change', onSystemTheme);
    removeEventListener('scroll', onScroll);
  };
}
