export const screenshots = {
  hero: { light: 'hero-light.png', dark: 'hero-dark.png', title: 'Photo gallery' },
  gallery: { light: 'feature-gallery-light.png', dark: 'feature-gallery-dark.png', title: 'Full-resolution viewer' },
  upload: { light: 'feature-upload-light.png', dark: 'feature-upload-dark.png', title: 'Upload queue' },
  trash: { light: 'feature-trash-light.png', dark: 'feature-trash-dark.png', title: 'Trash and recovery' },
  users: { light: 'feature-users-light.png', dark: 'feature-users-dark.png', title: 'Account administration' },
} as const;

export type Screenshot = keyof typeof screenshots;
