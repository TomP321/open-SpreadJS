import { notImplemented } from '../not-implemented.ts';
import type { AstNode } from '../calc/parser.ts';
import { Evaluator, type EvalHost } from '../calc/evaluate.ts';
import { CalcArray, type Value } from '../calc/values.ts';
import type { Row } from './types.ts';
import type { TableState } from './table-state.ts';

export function evaluateColumnFormula(
  this: TableState,
  row: Row,
  formula: AstNode,
  evaluating: Set<string>,
  scope?: Row[],
): unknown {
  const host: EvalHost = {
    resolveStructured: (tableName: string, spec: string) => {
      if (tableName)
        return notImplemented('GC.Data calculated column reference');
      const relative = /^\[@([+-]\d+)([^\]]+)\]$/.exec(spec);
      const absolute = /^\[#(\d+|last)\[([^\]]+)\]\]$/i.exec(spec);
      const current = /^\[@((?:\[[^\]]*\]|[^\]\[:,])+)\]$/.exec(spec);
      const column = /^\[([^\]#@]+)\]$/.exec(spec);
      const selection = /^\[([^\[]+)\[([^\]]+)\]\]$/.exec(spec);
      const field =
        relative?.[2] ??
        absolute?.[2] ??
        current?.[1] ??
        column?.[1] ??
        selection?.[2];
      if (!field) return notImplemented('GC.Data calculated column reference');
      const valueAt = (index: number): Value => {
        const target = this.get(index);
        // The evaluator accepts the existing dynamic column values; narrowing here would discard supported inputs.
        return (
          target ? this.resolveValue(target, field, evaluating) : undefined
        ) as Value;
      };
      if (column)
        return new CalcArray(
          scope
            ? // Preserve the same dynamic column values when supplying a formula array.
              scope.map((item) => [
                this.resolveValue(item, field, evaluating) as Value,
              ])
            : Array.from({ length: this.rowCount() }, (_, i) => [valueAt(i)]),
        );
      if (selection && !absolute) {
        const selector = selection[1]!.toLowerCase();
        if (selector === '#odd' || selector === '#even') {
          const start = selector === '#odd' ? 1 : 0;
          return new CalcArray(
            Array.from(
              { length: Math.ceil((this.rowCount() - start) / 2) },
              (_, i) => [valueAt(start + i * 2)],
            ),
          );
        }
        const position = (part: string): number | undefined => {
          if (part === '@') return this.indexOf(row);
          if (part === '#last') return this.rowCount() - 1;
          if (/^#\d+$/.test(part)) return Number(part.slice(1)) - 1;
          if (/^@[+-]\d+$/.test(part))
            return this.indexOf(row) + Number(part.slice(1));
          return undefined;
        };
        const indices: number[] = [];
        for (const part of selector.split(',')) {
          const bounds = part.split(':');
          const from = position(bounds[0]!);
          const to = bounds.length === 1 ? from : position(bounds[1]!);
          if (bounds.length > 2 || from === undefined || to === undefined) {
            return notImplemented('GC.Data calculated column reference');
          }
          for (
            let i = Math.max(0, from);
            i <= Math.min(this.rowCount() - 1, to);
            i++
          )
            indices.push(i);
        }
        return new CalcArray(indices.map((index) => [valueAt(index)]));
      }
      let index: number;
      if (relative) index = this.indexOf(row) + Number(relative[1]);
      else if (absolute)
        index =
          absolute[1]!.toLowerCase() === 'last'
            ? this.rowCount() - 1
            : Number(absolute[1]) - 1;
      else index = this.indexOf(row);
      return valueAt(index);
    },
    getCustomFunction: () => undefined,
    getCellValue: () =>
      notImplemented('GC.Data calculated column cell reference'),
    getSpillRange: () => undefined,
    resolveName: () => undefined,
    sheetFromName: () => undefined,
    hasFormula: () => false,
    getFormulaText: () => null,
    workbookIndex: () => 0,
    sheetCount: () => 0,
    isR1C1: () => false,
    allowDynamicArray: () => false,
  };
  const result = new Evaluator(host).evaluate(formula, {
    host,
    sheet:
      undefined as never /* standalone column formula: no owning sheet; the host callbacks above never read it */,
    row: 0,
    col: 0,
    arrayMode: false,
  });
  return result instanceof CalcArray ? result.array[0]?.[0] : result;
}
