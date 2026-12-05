import { NameInfo } from '../primitives.ts';
import { formulaToExpression } from '../calc/api.ts';
import {
  INVALID_CUSTOM_NAME,
  assertCustomName,
  assertNameFormula,
  normalizeNameFormula,
} from '../calc/custom-names.ts';
import type { Workbook } from '../workbook.ts';
import { workbookState } from './state.ts';

export function registerWorkbookName(
  this: Workbook,
  name: string,
  formula: string,
  baseRow: number,
  baseCol: number,
  comment?: string,
  isReadOnly?: boolean,
): void {
  const state = workbookState(this);
  assertCustomName(name, formula);
  const nameR1c1 = this.options?.referenceStyle === 1;
  assertNameFormula(formula.replace(/^=/, ''), nameR1c1);
  const key = name.toLowerCase();
  // Workbook scope enforces the same rules as the sheet scope, including case-insensitive uniqueness.
  const taken = state.names.get(key);
  if (taken) throw new Error(INVALID_CUSTOM_NAME);
  const info = new NameInfo(
    name,
    normalizeNameFormula(formula.replace(/^=/, ''), nameR1c1, () =>
      this.sheets.map((x) => x.name()),
    ),
    baseRow,
    baseCol,
    comment,
    isReadOnly,
  );
  info._sheetNames = () => this.sheets.map((x) => x.name());
  info._parse = (f: string) => formulaToExpression(this, f);
  info._onRename = (previous, next) => {
    const existing = state.names.get(next.toLowerCase());
    if (existing && existing !== info) throw new Error('Name already exists');
    state.names.delete(previous.toLowerCase());
    state.names.set(next.toLowerCase(), info);
  };
  state.names.set(key, info);
  info._onChange = () => state.calc?.namesChanged();
  state.calc?.namesChanged();
}
