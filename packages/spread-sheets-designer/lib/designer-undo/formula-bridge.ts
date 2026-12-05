import type { DesignerApi as Designer } from '../designer-api.ts';

/** Payload of the '__designerFormulaCommit' command registered by the formula-bar bridge. */
interface FormulaCommitCommand {
  cmd: string;
  row: number;
  col: number;
  value?: string;
  before: string;
  /** TASK 91: array-formula range when the committed cell is an array-formula anchor (`{=...}` text). */
  array?: { rowCount: number; colCount: number };
  sheetKey: number;
}

/**
 * TASK 109 (measured 2026-11-24 through the trial's own formula bar): committing a plain
 * number (`130`) stores it as a NUMBER (right-aligned, feeds aggregates like pivot
 * refreshes); only other literal text stays a string.
 */
function commitLiteral(text: string): unknown {
  const trimmed = text.trim();
  if (/^-?(?:\d+(?:\.\d+)?|\.\d+)(?:[eE][-+]?\d+)?$/.test(trimmed)) {
    const value = Number(trimmed);
    if (Number.isFinite(value)) return value;
  }
  return text;
}

export function installFormulaCommit(d: Designer): void {
  d.getWorkbook()
    .commandManager()
    .register('__designerFormulaCommit', {
      canUndo: true,
      execute: (
        _ctx: unknown,
        options: FormulaCommitCommand,
        isUndo: boolean,
      ) => {
        const sheet = d._undoSheets.get(options.sheetKey);
        if (!sheet) return false;
        if (isUndo) {
          sheet.fromJSON(JSON.parse(options.before));
        } else {
          const text = String(options.value ?? '');
          if (text.startsWith('{=') && text.endsWith('}')) {
            // TASK 91: array formula committed from the bar
            const range = options.array ?? { rowCount: 1, colCount: 1 };
            sheet.setArrayFormula(
              options.row,
              options.col,
              range.rowCount,
              range.colCount,
              text.slice(2, -1),
            );
          } else if (text.startsWith('='))
            sheet.setFormula(options.row, options.col, text);
          else {
            sheet.setFormula(options.row, options.col, null);
            sheet.setValue(
              options.row,
              options.col,
              text === '' ? null : commitLiteral(text),
            );
          }
        }
        d.invalidate();
        return true;
      },
    });
}
