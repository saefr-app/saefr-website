import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { screenshots, type Screenshot } from '../data/screenshots';

const themes = ['light', 'dark'] as const;

export function screenshotFiles(variant: Screenshot) {
  const config = screenshots[variant];
  const available = themes.filter((theme) => existsSync(resolve('public', 'screenshots', config[theme])));
  const missing = themes.filter((theme) => !available.includes(theme));
  return { config, available, hasFallback: missing.length > 0, fallbackTheme: missing.length === 1 ? missing[0] : undefined };
}
