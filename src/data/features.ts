import { HardDrive, Images, Trash, Users } from '@lucide/astro';

export const alphaFeatures = [
  {
    id: 'photo-management',
    icon: Images,
    title: 'Photo management',
    summary: 'Upload JPEG, PNG, and WebP photos, view them at full resolution, and download originals.',
    detail: 'Browse thumbnails in the gallery, open photos at full resolution, and download the originals. The Alpha accepts JPEG, PNG, and WebP images up to 20 MiB per file.',
    screenshot: 'gallery',
  },
  {
    id: 'trash',
    icon: Trash,
    title: 'Trash and recovery',
    summary: 'Restore photos from Trash or confirm permanent deletion when you’re ready.',
    detail: 'Photos moved to Trash stay recoverable. Restore them to your library or confirm permanent deletion. Saefr records the outcome so you can verify what was removed.',
    screenshot: 'trash',
  },
  {
    id: 'household-accounts',
    icon: Users,
    title: 'Multi-user accounts',
    summary: 'Give each person a private photo library on the same server.',
    detail: 'A household administrator manages accounts on one Saefr instance. Each member signs in to a separate library and can access only their own photos.',
    screenshot: 'users',
  },
] as const;

export const storageFeature = {
  id: 'verified-storage',
  icon: HardDrive,
  title: 'Verified local storage',
  summary: 'Saefr checks your Linux ext4 drive before accepting uploads.',
  detail: 'Saefr verifies the identity of the configured ext4 volume before accepting writes. If a drive is missing or the wrong volume is mounted, Saefr blocks the upload.',
};
