/* TASK 111: the Fill Effect dialog's model, shared by the dialog UI (FormatDialog.tsx)
 * and the style writer (commands/style-actions.ts). Probed on the trial: OK writes
 * `style.backColor = { degree, stops }` for the four directional shadings (Horizontal
 * 90°, Vertical 0°, Diagonal up 45°, Diagonal down 135° — CSS angle semantics) or
 * `{ stops, type: 'path', left, top, right, bottom }` for From corner (0) / From
 * center (0.5). Stops carry resolved hex colors, position 0..1. */

export const GRADIENT_SHADINGS = [
  'Horizontal',
  'Vertical',
  'Diagonal up',
  'Diagonal down',
  'From corner',
  'From center',
] as const; // Literal shading choices define the GradientShading union.
export type GradientShading = (typeof GRADIENT_SHADINGS)[number];

/** Dialog state: palette tokens ('Accent 1') or hex strings; resolved on write. */
export interface GradientState {
  color1: string;
  color2: string;
  shading: GradientShading;
}

/** The trial's backColor object for the current dialog state. */
export function buildGradientObject(
  resolve: (name: string) => string,
  fill: GradientState,
): Record<string, unknown> {
  const c1 = resolve(fill.color1 === '' ? '#ffffff' : fill.color1);
  const c2 = resolve(fill.color2 === '' ? '#ffffff' : fill.color2);
  const stops = [
    { color: c1, position: 0 },
    { color: c2, position: 1 },
  ];
  switch (fill.shading) {
    case 'Vertical':
      return { degree: 0, stops };
    case 'Diagonal up':
      return { degree: 45, stops };
    case 'Diagonal down':
      return { degree: 135, stops };
    case 'From corner':
      return { stops, type: 'path', left: 0, top: 0, right: 0, bottom: 0 };
    case 'From center':
      return {
        stops,
        type: 'path',
        top: 0.5,
        right: 0.5,
        left: 0.5,
        bottom: 0.5,
      };
    default:
      return { degree: 90, stops };
  }
}

/** Inverse mapping for reopening the dialog on a cell that already has a gradient. */
export function readGradientState(
  back: Record<string, unknown>,
): GradientState | undefined {
  // The workbook gradient record carries stop objects; Array.isArray only narrows the container.
  const stops = Array.isArray(back.stops)
    ? (back.stops as { color?: string; position?: number }[])
    : undefined;
  if (!stops || stops.length === 0) return undefined;
  const sorted = [...stops].sort(
    (a, b) => (a.position ?? 0) - (b.position ?? 0),
  );
  let shading: GradientShading = 'Horizontal';
  if (back.type === 'path')
    shading = Number(back.left ?? 0) === 0 ? 'From corner' : 'From center';
  else if (typeof back.degree === 'number') {
    const found = (
      ['Horizontal', 'Vertical', 'Diagonal up', 'Diagonal down'] as const
    ) /* Directional subset of GradientShading. */
      .find((name) => buildDegree(name) === back.degree);
    if (found) shading = found;
  }
  return {
    color1: String(sorted[0].color ?? '#ffffff'),
    color2: String(sorted[sorted.length - 1].color ?? '#ffffff'),
    shading,
  };
}

function buildDegree(shading: GradientShading): number {
  switch (shading) {
    case 'Vertical':
      return 0;
    case 'Diagonal up':
      return 45;
    case 'Diagonal down':
      return 135;
    default:
      return 90;
  }
}

/** CSS shorthand mirroring the core's canvas painter (previews only, not stored). */
export function gradientCss(
  resolve: (name: string) => string,
  fill: GradientState,
): string {
  const c1 = resolve(fill.color1 === '' ? '#ffffff' : fill.color1);
  const c2 = resolve(fill.color2 === '' ? '#ffffff' : fill.color2);
  switch (fill.shading) {
    case 'Vertical':
      return `linear-gradient(to top, ${c2}, ${c1})`;
    case 'Diagonal up':
      return `linear-gradient(to top right, ${c2}, ${c1})`;
    case 'Diagonal down':
      return `linear-gradient(to bottom right, ${c2}, ${c1})`;
    case 'From corner':
      return `radial-gradient(circle at 0 0, ${c1}, ${c2})`;
    case 'From center':
      return `radial-gradient(circle at 50% 50%, ${c1}, ${c2})`;
    default:
      return `linear-gradient(to right, ${c1}, ${c2})`;
  }
}
