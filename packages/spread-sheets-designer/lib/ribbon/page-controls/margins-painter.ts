import { paintCanvas } from "../../dialogs/DataDialogs.tsx";

/**
 * Page Setup "Margins" gallery. TASK 160 (`.probe/t160` re-probe, both sides): the trial
 * paints the WHOLE card list — thumbnails, preset names, the six-value grids and the two
 * separator rules — into ONE canvas spread-template row (260x255, three 85 px cards), so
 * the gallery carries no DOM text except the "Custom Margins..." row; the old DOM rows were
 * the "visually equal, DOM-text probes differ" gap recorded by TASK 158.
 * Measured law (light/dark): page frame x 19..56, y rel 13..68, 1 px #666666, white interior;
 * blue margin rules #81BEFC at round(inches x 11.43) px inside the frame edges; the ACTIVE
 * preset carries a selection box x 9..65, y 12..68, fill #ebebeb (dark #383838) + #969696
 * border; hover paints a full-card band #f5f5f5 (dark #3d3d3d); canvas separators #d1d1d1
 * (dark #666666) at y 84 and 169; name at x 75 (11 px semibold #242424, dark #ffffff), value
 * grid columns x 75/125/171/221 with baselines rel 32/47/62 (15 px pitch).
 */
export const MARGIN_CANVAS_W = 260;
export const MARGIN_CANVAS_H = 255;
export const MARGIN_CARD_H = 85;

/** The trial's card law: rule offsets inside the page frame, centi-inch -> CSS px. */
export function marginCardGeometry(values: { top: number; bottom: number; left: number; right: number; header?: number; footer?: number }): {
  x0: number; x1: number; y0: number; y1: number; left: number; right: number; top: number; bottom: number;
} {
  const x0 = 19, x1 = 56, y0 = 13, y1 = 68;
  const px = (centiInch: number): number => Math.round((centiInch / 100) * 11.43);
  return { x0, x1, y0, y1, left: x0 + px(values.left), right: x1 - px(values.right), top: y0 + px(values.top), bottom: y1 - px(values.bottom) };
}

type MarginPalette = { bg: string; hover: string; selFill: string; selLine: string; sep: string; frame: string; page: string; ink: string; rule: string };

export function paintMarginsCards(
  canvas: HTMLCanvasElement,
  presets: Array<{ name: string; values: { top: number; bottom: number; left: number; right: number; header: number; footer: number } }>,
  labels: string[][][],
  activeIndex: number,
  hoveredIndex: number,
  dark: boolean,
): void {
  const pal: MarginPalette = dark
    ? { bg: '#292929', hover: '#3d3d3d', selFill: '#383838', selLine: '#969696', sep: '#666666', frame: '#666666', page: '#ffffff', ink: '#ffffff', rule: '#81befc' }
    : { bg: '#ffffff', hover: '#f5f5f5', selFill: '#ebebeb', selLine: '#969696', sep: '#d1d1d1', frame: '#666666', page: '#ffffff', ink: '#242424', rule: '#81befc' };
  const height = presets.length * MARGIN_CARD_H;
  paintCanvas(canvas, (ctx) => {
    ctx.fillStyle = pal.bg;
    ctx.fillRect(0, 0, MARGIN_CANVAS_W, height);
    presets.forEach((preset, index) => {
      const top = index * MARGIN_CARD_H;
      if (hoveredIndex === index) {
        ctx.fillStyle = pal.hover;
        ctx.fillRect(0, top, MARGIN_CANVAS_W, MARGIN_CARD_H);
      }
      if (activeIndex === index) {
        ctx.fillStyle = pal.selFill;
        ctx.fillRect(9, top + 12, 57, 57);
        ctx.fillStyle = pal.selLine;
        ctx.fillRect(9, top + 12, 57, 1);
        ctx.fillRect(9, top + 68, 57, 1);
        ctx.fillRect(9, top + 12, 1, 57);
        ctx.fillRect(65, top + 12, 1, 57);
      }
      const g = marginCardGeometry(preset.values);
      ctx.fillStyle = pal.page;
      ctx.fillRect(g.x0, top + g.y0, g.x1 - g.x0 + 1, g.y1 - g.y0 + 1);
      ctx.fillStyle = pal.frame;
      ctx.fillRect(g.x0, top + g.y0, g.x1 - g.x0 + 1, 1);
      ctx.fillRect(g.x0, top + g.y1, g.x1 - g.x0 + 1, 1);
      ctx.fillRect(g.x0, top + g.y0, 1, g.y1 - g.y0 + 1);
      ctx.fillRect(g.x1, top + g.y0, 1, g.y1 - g.y0 + 1);
      ctx.fillStyle = pal.rule;
      ctx.fillRect(g.left, top + g.y0 + 1, 1, g.y1 - g.y0 - 1);
      ctx.fillRect(g.right, top + g.y0 + 1, 1, g.y1 - g.y0 - 1);
      ctx.fillRect(g.x0 + 1, top + g.top, g.x1 - g.x0 - 1, 1);
      ctx.fillRect(g.x0 + 1, top + g.bottom, g.x1 - g.x0 - 1, 1);
      if (/Custom/.test(preset.name)) {
        /* The trial's Custom card: a 5-point star outline drawn on the page centre
           (measured: 14x16 px, centre rel (38, 36.5)) — our own star path. */
        ctx.strokeStyle = pal.frame;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        for (let point = 0; point < 10; point++) {
          const angle = -Math.PI / 2 + (point * Math.PI) / 5;
          const radius = point % 2 === 0 ? 8 : 3.4;
          const x = 38 + Math.cos(angle) * radius;
          const y = top + 36.5 + Math.sin(angle) * radius;
          if (point === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.closePath();
        ctx.stroke();
      }
      ctx.textBaseline = 'alphabetic';
      ctx.fillStyle = pal.ink;
      ctx.font = '600 11px Calibri, Carlito, sans-serif';
      ctx.fillText(preset.name, 75, top + 14);
      ctx.font = '11px Calibri, Carlito, sans-serif';
      const rows = labels[index] ?? [];
      rows.forEach((pair, rowIndex) => {
        const baseline = top + 32 + rowIndex * 15;
        ctx.fillText(pair[0], 75, baseline);
        ctx.fillText(pair[1], 125, baseline);
        ctx.fillText(pair[2], 171, baseline);
        ctx.fillText(pair[3], 221, baseline);
      });
    });
    ctx.fillStyle = pal.sep;
    for (let line = 1; line < presets.length; line++) ctx.fillRect(0, line * MARGIN_CARD_H - 1, MARGIN_CANVAS_W, 1);
  });
}
