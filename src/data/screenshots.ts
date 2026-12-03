export const screenshots = {
  hero: { light: 'hero-light.png', dark: 'hero-dark.png', title: 'Photo gallery' },
  users: { light: 'feature-users-light.png', dark: 'feature-users-dark.png', title: 'Account administration' },
} as const;

export type Screenshot = keyof typeof screenshots;
