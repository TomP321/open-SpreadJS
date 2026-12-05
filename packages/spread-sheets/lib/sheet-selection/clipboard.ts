import type { Worksheet } from '../worksheet.ts';

export function _clipboardMode(sheet: Worksheet): 'none' | 'copy' | 'cut' {
  // The clipboard flags are private on the interaction controller; read its existing runtime shape.
  const interaction = sheet._view()?.interaction as
    { clipboard?: unknown; cut?: boolean } | undefined;
  if (!interaction?.clipboard) return 'none';
  return interaction.cut ? 'cut' : 'copy';
}

export function _clipboardSource(sheet: Worksheet): {
  sheetName: string;
  row: number;
  col: number;
  rowCount: number;
  colCount: number;
} | null {
  // The controller keeps clipboard state private; this view only reads its source coordinates.
  const interaction = sheet._view()?.interaction as
    | {
        clipboard?: {
          sheet?: { name(): string };
          range: {
            row: number;
            col: number;
            rowCount: number;
            colCount: number;
          };
        };
      }
    | undefined;
  const clip = interaction?.clipboard;
  if (!clip) return null;
  const r = clip.range;
  return {
    sheetName: clip.sheet?.name() ?? '',
    row: r.row,
    col: r.col,
    rowCount: r.rowCount,
    colCount: r.colCount,
  };
}
