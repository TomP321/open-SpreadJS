import { type GeomKey } from './shape-formula-paths.ts';
import { ShapeBase } from './shape-base.ts';
import { type ShapeBaseState } from './shape-base-state.ts';

export function shapeBaseReadGeom(
  receiver: ShapeBase,
  key: GeomKey,
): number | string | undefined {
  // Internal view of the original receiver; private fields and prototype methods remain on it.
  const state = receiver as unknown as ShapeBaseState;
  const formula = state.formulas.get(key);
  if (formula) {
    const value = state.evaluate(key, formula);
    const cached = state.formulaCache.get(key);
    if (!cached || cached.text !== formula || cached.value !== value) {
      state.formulaCache.set(key, { text: formula, value });
      if (key === 'width' || key === 'height') {
        state.size[key] = value;
        state.rederiveEnd(key === 'width' ? 'column' : 'row');
      } else state.setStartPx(key === 'x' ? 'column' : 'row', value);
    }
  }
  const text = state.geometryText.get(key);
  if (text !== undefined) return text;
  return key === 'width' || key === 'height'
    ? state.span(key)
    : state.position(key);
}

export function shapeBaseWriteGeom<T extends ShapeBase>(
  receiver: T,
  key: GeomKey,
  value: number | string,
): T {
  // Internal view of the original receiver; private fields and prototype methods remain on it.
  const state = receiver as unknown as ShapeBaseState;
  if (typeof value === 'string') {
    const text = value.trim();
    if (text.startsWith('=')) {
      state.setFormula(key, text);
      return receiver;
    }
    const numeric = Number(text);
    if (!Number.isFinite(numeric)) {
      // A percentage string is stored verbatim and reads back verbatim, like the trial;
      // the trial's own geometry maths collapses the far anchor to 0 for it.
      state.geometryText.set(key, text);
      const a = state.anchor;
      switch (key) {
        case 'width':
          state.size.width = 0;
          a.endCol = 0;
          a.endColumnOffset = 0;
          break;
        case 'height':
          state.size.height = 0;
          a.endRow = 0;
          a.endRowOffset = 0;
          break;
        case 'x':
          a.col = 0;
          a.colOffset = 0;
          break;
        default:
          a.row = 0;
          a.rowOffset = 0;
      }
      state.publish();
      state._sheet?._view()?.schedule();
      return receiver;
    }
    state.geometryText.delete(key);
    state.applyNumber(key, numeric);
    return receiver;
  }
  state.geometryText.delete(key);
  state.applyNumber(key, Number(value));
  return receiver;
}

export function shapeBaseApplyNumber(
  receiver: ShapeBase,
  key: GeomKey,
  numeric: number,
): void {
  // Internal view of the original receiver; private fields and prototype methods remain on it.
  const state = receiver as unknown as ShapeBaseState;
  if (key === 'width' || key === 'height') {
    state.size[key] = numeric;
    state.rederiveEnd(key === 'width' ? 'column' : 'row');
    state.publish();
  } else {
    state.setStartPx(key === 'x' ? 'column' : 'row', numeric);
  }
  state._sheet?._view()?.schedule();
}
