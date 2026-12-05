import type { Worksheet } from '../worksheet.ts';

export function recalcCrossTransfer(
  source: Worksheet,
  target: Worksheet,
  touched: [number, number][],
  cleared: [number, number][],
  move: boolean,
): void {
  target.suspendCalcService();
  try {
    for (const [r, c] of touched) {
      const formula = target._getFormula(r, c);
      if (formula)
        target.queueCalc({ kind: 'formula', row: r, col: c, formula });
      else
        target.queueCalc({
          kind: 'value',
          row: r,
          col: c,
          value: target.getValue(r, c),
        });
    }
  } finally {
    target.resumeCalcService();
  }
  if (move) {
    source.suspendCalcService();
    try {
      for (const [r, c] of cleared)
        source.queueCalc({
          kind: 'value',
          row: r,
          col: c,
          value: source.getValue(r, c),
        });
    } finally {
      source.resumeCalcService();
    }
  }
}
