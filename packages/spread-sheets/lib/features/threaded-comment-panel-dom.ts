import { ltext } from '../localization.ts';
import { resolveCachedUser } from '../threaded-comments.ts';

/** Threaded-comment panel captions (`comments.*` language namespace). */
export const ctext = (
  key: string,
  fallback: string,
  ...args: (string | number)[]
) => ltext(`comments.${key}`, fallback, ...args);

export function hostElement(host: HTMLElement | string): HTMLElement {
  const element =
    typeof host === 'string' ? document.getElementById(host) : host;
  if (!element) throw new Error('Control host not found');
  return element;
}

/** Our own icon glyphs (drawn paths, no bitmaps): `size` is the rendered square. */
export function icon(
  name:
    'new' | 'filter' | 'more' | 'dots' | 'reopen' | 'close' | 'check' | 'post',
  size = 14,
): SVGSVGElement {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('width', String(size));
  svg.setAttribute('height', String(size));
  svg.setAttribute('viewBox', '0 0 16 16');
  svg.setAttribute('aria-hidden', 'true');
  const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
  let pathData: string;
  switch (name) {
    case 'new':
      pathData = 'M3 3h7l3 3v7a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V3zM10 3v3h3';
      break;
    case 'filter':
      pathData = 'M3 4h10l-4 4.5V13L7 11v-3.5L3 4z';
      break;
    case 'more':
      pathData = 'M4 6l4 4 4-4';
      break;
    case 'dots':
      pathData = 'M3 8.5h.01M8 8.5h.01M13 8.5h.01';
      break;
    case 'reopen':
      pathData = 'M13 8a5 5 0 1 0-1.5 3.5M13 5v3.5h-3.5';
      break;
    case 'close':
      pathData = 'M4 4l8 8M12 4l-8 8';
      break;
    case 'check':
      pathData = 'M3 8.5l3.5 3.5L13 5.5';
      break;
    default:
      pathData = 'M2.5 8.5h9M8.5 5l3.5 3.5-3.5 3.5';
  }
  path.setAttribute('d', pathData);
  path.setAttribute('fill', 'none');
  path.setAttribute('stroke', 'currentColor');
  path.setAttribute('stroke-width', '1.3');
  path.setAttribute('stroke-linejoin', 'round');
  path.setAttribute('stroke-linecap', 'round');
  if (name === 'dots') path.setAttribute('stroke-width', '2.4');
  svg.appendChild(path);
  return svg;
}

/** Reply-editor chip for a mention (carries the user id for serialisation). */
export const CHIP_CLASS = 'sheetsmith-tc-mention-chip';

/** Format like the trial's reply timestamp ("1/2/2026 11:00:00", local fields). */
export function trialTimestamp(date: Date): string {
  if (!(date instanceof Date) || Number.isNaN(date.getTime())) return '';
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${date.getMonth() + 1}/${date.getDate()}/${date.getFullYear()} ${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`;
}

export const displayName = (id: string): string =>
  resolveCachedUser(id)?.name || ctext('guest', 'Guest');
