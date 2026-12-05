import type { Worksheet } from '../worksheet.ts';
import type { LineBorder, Style } from '../primitives.ts';

/** Border width in points and CSS style per `LineStyle` value, as the trial emits them. */
const BORDER_CSS: [string, string][] = [
  ['undefined', 'none'],
  ['0.5', 'solid'],
  ['1', 'solid'],
  ['0.5', 'dashed'],
  ['0.5', 'dotted'],
  ['1.5', 'solid'],
  ['1.5', 'double'],
  ['0.5', 'dotted'],
  ['1', 'dashed'],
  ['0.5', 'dashed'],
  ['1', 'dashed'],
  ['0.5', 'dashed'],
  ['1', 'dashed'],
  ['1', 'dashed'],
];
const BORDER_EDGES = ['top', 'bottom', 'left', 'right'];
const OPPOSITE: Record<string, string> = {
  top: 'bottom',
  bottom: 'top',
  left: 'right',
  right: 'left',
};

export function appendHtmlBorders(
  parts: string[],
  sheet: Worksheet,
  style: Style,
  isHeader: boolean,
): void {
  const borders: Record<string, LineBorder | undefined> = {};
  // Style exposes dynamic slots as unknown; border slots carry LineBorder instances.
  for (const edge of BORDER_EDGES)
    borders[edge] = style[`border${edge[0].toUpperCase()}${edge.slice(1)}`] as
      LineBorder | undefined;
  for (const edge of ['left', 'right', 'top', 'bottom']) {
    const border = borders[edge];
    if (!border) continue;
    const [weight, line] = BORDER_CSS[Number(border.style)] ?? BORDER_CSS[1];
    parts.push(`border-${edge}: ${weight}pt ${line} ${border.color}; `);
  }
  const header = isHeader;
  for (const edge of BORDER_EDGES) {
    if (borders[edge] || borders[OPPOSITE[edge]!]) continue;
    // Header cells always show their separators; the viewport follows the gridline options.
    const shown =
      header ||
      (edge === 'top' || edge === 'bottom'
        ? sheet.options.gridline.showHorizontalGridline
        : sheet.options.gridline.showVerticalGridline);
    if (!shown || (!header && style.backColor != null)) continue;
    parts.push(
      `border-${edge}: 1px solid ${header ? '#d4d4d4' : String(sheet.options.gridline.color)}; `,
    );
  }
}
