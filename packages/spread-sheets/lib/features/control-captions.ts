import { ltext } from '../localization.ts';

/** Control captions (`controls.*` / `status.*` language namespaces). */
export const ctext = (
  key: string,
  fallback: string,
  ...args: (string | number)[]
) => ltext(`controls.${key}`, fallback, ...args);

export const stext = (
  key: string,
  fallback: string,
  ...args: (string | number)[]
) => ltext(`status.${key}`, fallback, ...args);
