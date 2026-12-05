import type { CalcEngine } from './engine.ts';
import { columnNumber } from './engine-ast.ts';

export function calculate(
  engine: CalcEngine,
  type = 0,
  address?: string,
): void {
  engine.pending.length = 0;
  // `CalculationType.rebuild` (1) re-parses every stored formula first, which
  // is what drops the function bindings a formula took when it was parsed.
  if (type === 1) {
    engine.rebuildFormulas(false);
    engine.recalculate(undefined, true, type);
    return;
  }
  // TASK 159 (trial probe `.probe/f159/cm.mjs`): an address that is just a SHEET NAME recalculates the
  // formulas of that sheet only — other sheets keep their values, even when they read from it.
  const namedSheet = address ? engine.sheetFromName(address) : undefined;
  if (namedSheet) {
    engine.recalculate(undefined, true, type, namedSheet);
    return;
  }
  if (address) {
    const match = /(?:([^!]+)!)?([A-Za-z]+)(\d+)(?::([A-Za-z]+)(\d+))?/.exec(
      address.replace(/\$/g, ''),
    );
    if (match) {
      const sheet = match[1]
        ? engine.sheetFromName(match[1])
        : engine.workbook.getActiveSheet();
      if (sheet) {
        engine.pending.push({
          sheet,
          row: Number(match[3]) - 1,
          col: columnNumber(match[2]!),
        });
        engine.recalculate(sheet, false, type);
        return;
      }
    }
  }
  if (type === 0 || type === 1) engine.recalculate(undefined, true, type);
  else engine.recalculate(undefined, false, type);
}
