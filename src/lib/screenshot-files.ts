import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { screenshots, type Screenshot } from '../data/screenshots';

const themes = ['light', 'dark'] as const;

export function screenshotFiles(variant: Screenshot) {
  const config = screenshots[variant];
  const names = 'legacy' in config ? [config.name, config.legacy] : [config.name];
  const captures = themes.flatMap((theme) => {
    const filename = names.map((name) => `${name}-${theme}.png`)
      .find((name) => existsSync(resolve('public', 'screenshots', name)));
    return filename ? [{ theme, filename }] : [];
  });
  const fallbackTheme = captures.length === 1 ? themes.find((theme) => theme !== captures[0].theme) : undefined;
  return { config, captures, hasFallback: captures.length < themes.length, fallbackTheme };
}
