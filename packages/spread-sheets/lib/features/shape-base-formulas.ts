import { type Worksheet } from '../worksheet.ts';
import {
  SHAPE_FORMULA_PATHS,
  type GeomKey,
  qualifyShapeFormula,
} from './shape-formula-paths.ts';
import { ShapeBase } from './shape-base.ts';
import { type ShapeBaseState } from './shape-base-state.ts';

export function shapeBaseEvaluate(
  receiver: ShapeBase,
  key: string,
  formula: string,
): number {
  // Internal view of the original receiver; private fields and prototype methods remain on it.
  const state = receiver as unknown as ShapeBaseState;
  const sheet = state._sheet;
  // The optional formula-value hook is a structural extension of ICalcEngine.
  const engine = sheet?.calcEngine as
    | {
        evaluateFormulaValue?: (
          context: Worksheet,
          text: string,
          row: number,
          col: number,
        ) => unknown;
      }
    | undefined;
  if (!sheet || !engine?.evaluateFormulaValue)
    return state.formulaCache.get(key)?.value ?? 0;
  try {
    const value = engine.evaluateFormulaValue(sheet, formula, 0, 0);
    const numeric = typeof value === 'number' ? value : Number(value);
    return Number.isFinite(numeric) ? numeric : 0;
  } catch {
    return 0;
  }
}

export function shapeBaseSetFormula(
  receiver: ShapeBase,
  path: string,
  formula: string,
): void {
  // Internal view of the original receiver; private fields and prototype methods remain on it.
  const state = receiver as unknown as ShapeBaseState;
  const key = String(path);
  if (!SHAPE_FORMULA_PATHS.has(key)) return;
  if (formula === undefined || formula === null || formula === '') {
    state.formulas.delete(key);
    state.formulaCache.delete(key);
    state.geometryText.set(key, '');
    return;
  }
  const text = String(formula);
  if (!text.startsWith('=')) {
    // A plain number sets the value without becoming a formula (trial: `getFormula` stays unset).
    state.formulas.delete(key);
    state.formulaCache.delete(key);
    state.geometryText.delete(key);
    // The existing geometry-path whitelist admits exactly GeomKey values.
    state.applyNumber(key as GeomKey, Number(text));
    return;
  }
  const sheetName = state._sheet?.name();
  state.formulas.set(
    key,
    sheetName ? qualifyShapeFormula(text, String(sheetName)) : text,
  );
  state.geometryText.delete(key);
  // The preceding set stores a string; preserve both lookups around the virtual evaluate call.
  const value = state.evaluate(key, state.formulas.get(key) as string);
  // The formula cache retains the raw string read after evaluation.
  state.formulaCache.set(key, {
    text: state.formulas.get(key) as string,
    value,
  });
  if (key === 'width' || key === 'height') {
    state.size[key] = value;
    state.rederiveEnd(key === 'width' ? 'column' : 'row');
  } else state.setStartPx(key === 'x' ? 'column' : 'row', value);
  state._sheet?._view()?.schedule();
}
