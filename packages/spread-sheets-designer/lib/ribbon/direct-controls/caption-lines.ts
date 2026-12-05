import type { ReactNode } from 'react';
import { createElement } from 'react';

/** Big buttons whose caption the reference breaks into two lines itself (two separate text runs). */
const BROKEN_BEFORE_LAST_WORD: ReadonlySet<string> = new Set([
  'pivotTableChangeDataSource',
]);

/** The caption of a big button: plain text, except for the commands listed above (one block per line). */
export function ribbonCaption(
  name: string,
  text: string | undefined,
): ReactNode {
  if (!text || !BROKEN_BEFORE_LAST_WORD.has(name)) return text;
  const split = text.lastIndexOf(' ');
  if (split <= 0) return text;
  return [text.slice(0, split), text.slice(split + 1)].map((line) =>
    createElement(
      'span',
      { className: 'gc-designer-ribbon-text-line', key: line },
      line,
    ),
  );
}
