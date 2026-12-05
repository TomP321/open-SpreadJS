import type { ScriptTypeface } from './theme-types.ts';
import { FONT_DATA } from './theme-font-data.ts';

// Parses the compact script fallback tables kept in `FONT_DATA` below.
function parseFontScripts(spec: string): ScriptTypeface[] {
  return spec
    .split('|')
    .filter(Boolean)
    .map((entry) => {
      const at = entry.indexOf('=');
      return { script: entry.slice(0, at), typeface: entry.slice(at + 1) };
    });
}
/** Parsed script fallback tables of the built-in font schemes. */
export const FONT_SCRIPTS: Record<
  string,
  { heading: ScriptTypeface[]; body: ScriptTypeface[] }
> = Object.fromEntries(
  Object.entries(FONT_DATA).map(([name, [, , hs, bs]]) => [
    name,
    { heading: parseFontScripts(hs), body: parseFontScripts(bs) },
  ]),
);
