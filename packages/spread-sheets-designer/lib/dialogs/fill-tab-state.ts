import { readGradientState, type GradientState } from './fill-effect.ts';

/* ---------------- Fill tab (task 43) ----------------
 * Trial layout: Background Color label + inline palette column (No Color button, theme/tint/
 * standard swatch grid, Fill Effect... / More Colors... buttons) on the left; Pattern Color
 * dropdown and Pattern Style combo on the right; the wide Sample fieldset below drawing the
 * current fill. Selecting a swatch stores the display name (like the trial's backColor
 * "Accent 1"); a pattern makes the writer emit the IPatternFill {type, patternColor,
 * backgroundColor} the trial writes in that case. */
export const PATTERN_STYLES = [
  { type: 1, name: 'Solid' },
  { type: 2, name: 'Dark Gray' },
  { type: 3, name: 'Medium Gray' },
  { type: 4, name: 'Light Gray' },
  { type: 5, name: '12.5% Gray' },
  { type: 6, name: '6.25% Gray' },
  { type: 7, name: 'Dark Horizontal' },
  { type: 8, name: 'Dark Vertical' },
  { type: 9, name: 'Dark Down' },
  { type: 10, name: 'Dark Up' },
  { type: 11, name: 'Dark Grid' },
  { type: 12, name: 'Dark Trellis' },
  { type: 13, name: 'Light Horizontal' },
  { type: 14, name: 'Light Vertical' },
  { type: 15, name: 'Light Down' },
  { type: 16, name: 'Light Up' },
  { type: 17, name: 'Light Grid' },
  { type: 18, name: 'Light Trellis' },
];

export interface FillState {
  bg: string | null | undefined;
  patternColor: string;
  patternType: number | undefined;
  gradient?: Record<string, unknown>;
  gradientState?: GradientState;
}

export function readFillState(data: Record<string, unknown>): FillState {
  // FillTab writes a FillState under the dynamic fill key.
  const given = data.fill as FillState | undefined;
  if (given) return given;
  const backColor = data.backColor;
  if (backColor && typeof backColor === 'object') {
    // Cell backColor objects represent patterns or gradients; DialogData does not encode their shape.
    const pattern = backColor as {
      type?: number;
      patternColor?: string;
      backgroundColor?: string;
      stops?: unknown;
    };
    if (Array.isArray(pattern.stops)) {
      // A gradient is the same workbook record, read and retained with its dynamic keys.
      const gradientState = readGradientState(
        pattern as Record<string, unknown>,
      );
      return {
        bg: undefined,
        patternColor: '',
        patternType: undefined,
        gradient: backColor as Record<string, unknown>,
        gradientState,
      };
    }
    return {
      bg: pattern.backgroundColor || undefined,
      patternColor: pattern.patternColor ?? '',
      patternType: Number(pattern.type),
    };
  }
  return {
    bg: typeof backColor === 'string' ? backColor : undefined,
    patternColor: '',
    patternType: undefined,
  };
}
