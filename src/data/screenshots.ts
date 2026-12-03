export const screenshots = {
  hero: { name: 'hero', title: 'Photo library' },
  gallery: { name: 'viewer', legacy: 'feature-gallery', title: 'Photo viewer' },
  upload: { name: 'upload', legacy: 'feature-upload', title: 'Photo uploads' },
  trash: { name: 'trash', legacy: 'feature-trash', title: 'Trash' },
  users: { name: 'admin-users', legacy: 'feature-users', title: 'Account administration' },
} as const;

export type Screenshot = keyof typeof screenshots;
