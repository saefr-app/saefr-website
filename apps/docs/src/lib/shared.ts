export const appName = 'Saefr Photos';
export const docsRoute = '/';

export const gitConfig = {
  user: 'saefr-app',
  repo: 'saefr-website',
  branch: 'main',
};

/** Public product repository linked from the docs header GitHub button. */
export const photosGitHubUrl = 'https://github.com/saefr-app/saefr-photos';

/** Editor path of a content page inside the monorepo. */
export function getContentPath(pagePath: string) {
  return `apps/docs/src/content/docs/${pagePath}`;
}
