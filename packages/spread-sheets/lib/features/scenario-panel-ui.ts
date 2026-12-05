// GC.Spread.Sheets.Scenarios.ScenarioPanel (TASK 46 item 4).
// Contract: core d.ts ScenarioPanel class (constructor(host, workbook?),
// attach(workbook), detach(), refresh(), destroy(), static findControl).
// Trial reference (probe panels46d/panels46f on the official core page): the
// panel renders a titled side panel with an icon row (Add / Restore All /
// Delete All), an "Activate: <name>" badge, a header Deactivate button and a
// scenario list (one card per scenario, aria roles list/listitem) with the
// empty text "No Scenarios defined. Choose Add to add scenarios". attach /
// detach / refresh / destroy all answer undefined; destroy empties the host
// and detaches; findControl maps the host element or id to the panel (null
// when unknown or destroyed); detach keeps the rendered DOM. The official
// panel renders through web components; ours builds its own light DOM (like
// the sibling controls) with our own class names and icons.
import { ltext } from '../localization.ts';

/** Scenario panel captions (`scenarios.*` language namespace). */
export const stext = (
  key: string,
  fallback: string,
  ...args: (string | number)[]
) => ltext(`scenarios.${key}`, fallback, ...args);

export function hostElement(host: HTMLElement | string): HTMLElement {
  const element =
    typeof host === 'string' ? document.getElementById(host) : host;
  if (!element) throw new Error('Control host not found');
  return element;
}

/** Our own 14 px icon glyphs (drawn paths, no bitmaps). */
export function icon(
  name: 'add' | 'restore' | 'delete' | 'deactivate' | 'up' | 'down' | 'trash',
): SVGSVGElement {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('class', 'sheetsmith-scenario-icon');
  svg.setAttribute('width', '14');
  svg.setAttribute('height', '14');
  svg.setAttribute('viewBox', '0 0 16 16');
  svg.setAttribute('aria-hidden', 'true');
  const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
  let pathData: string;
  switch (name) {
    case 'add':
      pathData = 'M8 3v10M3 8h10';
      break;
    case 'restore':
      pathData = 'M13 8a5 5 0 1 1-1.5-3.6M12 1.5V5h-3.5';
      break;
    case 'up':
      pathData = 'M3 10l5-5 5 5';
      break;
    case 'down':
      pathData = 'M3 6l5 5 5-5';
      break;
    case 'trash':
      pathData = 'M3 4h10M6 4V3h4v1M5 4l.6 8h4.8L11 4';
      break;
    default:
      pathData = 'M4 4l8 8M12 4l-8 8';
  }
  path.setAttribute('d', pathData);
  path.setAttribute('fill', 'none');
  path.setAttribute('stroke', 'currentColor');
  path.setAttribute('stroke-width', '1.4');
  path.setAttribute('stroke-linecap', 'round');
  svg.appendChild(path);
  return svg;
}
