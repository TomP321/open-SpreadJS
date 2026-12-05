import type { DesignerApi as Designer } from '../../designer-api.ts';

export function applyFormatFill(
  d: Designer,
  data: Record<string, unknown>,
  set: (property: string, value: unknown) => void,
): void {
  if (data.fill !== undefined) {
    // Fill tab state: a pattern writes the IPatternFill record exactly like the trial
    // ({type, patternColor, backgroundColor}); otherwise the background token ('Accent 1',
    // '#FF0000', ...) or undefined for No Color. Inside a pattern the trial stores the
    // background as a resolved colour — theme names become lower-case hex ('Accent 2' ->
    // '#ed7d31'), hex tokens pass through unchanged (probed .probe/t43/official-writes.json).
    interface FillDraft {
      bg?: string | null;
      patternColor?: string;
      patternType?: number;
      gradient?: Record<string, unknown>;
    }
    // The Fill tab submits its nested draft through the generic command payload.
    const fill = data.fill as FillDraft;
    if (fill.patternType) {
      const bg = fill.bg ?? '';
      const schemes = d.gc.Spread.Sheets.ThemeColors;
      const resolved =
        bg && !/^#/i.test(bg) ? (schemes.Office.getColor(bg) ?? bg) : bg;
      set('backColor', {
        type: Number(fill.patternType),
        patternColor: fill.patternColor ?? '',
        backgroundColor: resolved,
      });
    } else if (fill.gradient) {
      // TASK 111: the Fill Effect dialog stores the trial's gradient object
      // ({degree, stops} or {stops, type:'path', ...}) with resolved hex stops.
      set('backColor', { ...fill.gradient });
    } else if (fill.bg !== undefined)
      set('backColor', fill.bg === null ? undefined : String(fill.bg));
  }
}
