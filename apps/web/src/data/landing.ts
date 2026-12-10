/** Photos that travel phone → laptop, in order. */
export const inbox = [
  { photo: 'photo-1', dither: 'dither-1' },
  { photo: 'photo-2', dither: 'dither-2' },
  { photo: 'photo-3', dither: 'dither-3' },
] as const;

/** Shelf contents on the "your own devices" side. */
export const vault: readonly (readonly string[])[] = [
  ['photo-4', 'photo-2', 'photo-5', 'photo-6'],
  ['photo-7', 'photo-3', 'photo-1', 'photo-4'],
  ['photo-5', 'photo-6', 'photo-2', 'photo-3'],
];

export const prints = ['photo-4', 'photo-5', 'photo-6', 'photo-7'] as const;

export const LOCK_PATH = 'M8.2 10.5V7.8a3.8 3.8 0 0 1 7.6 0v2.7';
export const LOCK_RECT = { x: 5, y: 10.5, width: 14, height: 9.6, rx: 2.2 };
