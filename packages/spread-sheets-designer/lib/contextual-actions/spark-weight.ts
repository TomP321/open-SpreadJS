import type { DesignerApi as Designer } from '../designer-api.ts';
import { messageText } from '../resolve.ts';
import { repaint } from './shared.ts';
import { selectedSparklines } from './spark-selection.ts';
import { updateSparkSetting } from './spark-settings.ts';

/**
 * The core stores `lineWeight` in PIXELS; the trial's combo shows points
 * (px × 0.75) with mixed-fraction glyphs and a Custom Weight dialog that takes
 * pt (measured on the trial through the public API: a fresh setting reports
 * lineWeight 1 and the combo shows "¾ pt"; picking "1 pt" writes 4/3 px —
 * `.probe/t74/combo28-official.json` and the 5188 probe of Nov 20).
 */
export const sparklineWeightItems: {
  value: string;
  text: string;
  iconClass: string;
}[] = [
  {
    value: 'sparline-weight-1/4',
    text: '¼ pt',
    iconClass: 'ribbon-control-dropdown-sparkline-dot25',
  },
  {
    value: 'sparline-weight-1/2',
    text: '½ pt',
    iconClass: 'ribbon-control-dropdown-sparkline-dot25',
  },
  {
    value: 'sparline-weight-3/4',
    text: '¾ pt',
    iconClass: 'ribbon-control-dropdown-sparkline-dot25',
  },
  {
    value: 'sparline-weight-1',
    text: '1 pt',
    iconClass: 'ribbon-control-dropdown-sparkline-dot1',
  },
  {
    value: 'sparline-weight-1-1/2',
    text: '1½ pt',
    iconClass: 'ribbon-control-dropdown-sparkline-dot1',
  },
  {
    value: 'sparline-weight-2-1/4',
    text: '2¼ pt',
    iconClass: 'ribbon-control-dropdown-sparkline-dot225',
  },
  {
    value: 'sparline-weight-3',
    text: '3 pt',
    iconClass: 'ribbon-control-dropdown-sparkline-dot3',
  },
  {
    value: 'sparline-weight-4-1/2',
    text: '4½ pt',
    iconClass: 'ribbon-control-dropdown-sparkline-dot45',
  },
  {
    value: 'sparline-weight-6',
    text: '6 pt',
    iconClass: 'ribbon-control-dropdown-sparkline-dot6',
  },
  {
    value: 'sparline-weight-custom',
    text: 'Custom Weight...',
    iconClass: 'ribbon-control-dropdown-sparkline-weight-custom',
  },
];

/** POINTS → the combo's display text (¼ glyphs for quarter values). */
export function weightDisplayText(points: number): string {
  const quarters = points * 4;
  if (
    Number.isFinite(quarters) &&
    quarters > 0 &&
    Math.abs(quarters - Math.round(quarters)) < 1e-9
  ) {
    const q = Math.round(quarters);
    const whole = Math.floor(q / 4);
    const glyph = ['', '¼', '½', '¾'][q % 4];
    if (!whole) return `${glyph} pt`;
    return glyph ? `${whole}${glyph} pt` : `${whole} pt`;
  }
  return `${Number(points.toFixed(2))} pt`;
}

/** POINTS from a combo/dialog value; null when unparseable, 'custom' for the dialog row. */
export function weightPoints(value: unknown): number | 'custom' | null {
  const raw = String(value ?? '').trim();
  if (!raw) return null;
  if (raw === 'sparline-weight-custom' || /^custom$/i.test(raw))
    return 'custom';
  const preset = /^sparline-weight-(.+)$/.exec(raw);
  if (preset) return parsePoints(preset[1]);
  return parsePoints(raw.replace(/pts?\.?$/i, '').trim());
}

function parsePoints(text: string): number | null {
  // Trial values: "2-1/4" means the mixed number 2¼ (the dash is a separator).
  const mixed = /^(\d+)[-–](\d+)\/(\d+)$/.exec(text);
  if (mixed) return Number(mixed[1]) + Number(mixed[2]) / Number(mixed[3]);
  const frac = /^(\d+)\/(\d+)$/.exec(text);
  if (frac) return Number(frac[1]) / Number(frac[2]);
  const number = Number.parseFloat(text);
  return Number.isFinite(number) && number > 0 ? number : null;
}

/** px → pt for display; pt → px for writing. */
export const pointsOf = (px: number): number => px * 0.75;
export const pixelsOf = (pt: number): number => (pt * 4) / 3;

/**
 * The combo's "Custom Weight..." row (trial labels transcribed from the running
 * UI; the input is prefilled with the current POINTS value, measured `0.75`).
 */
export function showSparklineWeightDialog(
  d: Designer,
  currentPoints: number,
): void {
  d.showDialog(
    'sparklineWeightDialogTemplate',
    { weight: String(Number(currentPoints.toFixed(2))) },
    (submitted) => {
      const points = weightPoints(submitted.weight);
      if (points === null || points === 'custom') return;
      for (const spark of selectedSparklines(d))
        updateSparkSetting(spark, { lineWeight: pixelsOf(points) });
      repaint(d);
    },
    (error) => {
      if (
        /* Dialog rejections expose message on Error or an error-like object. */ (
          error as Error
        )?.message !== 'Cancelled'
      )
        d.showMessageBox(
          String(error),
          messageText(d, 'sparklineWeight', 'Sparkline Weight'),
          3,
        );
    },
  );
}
