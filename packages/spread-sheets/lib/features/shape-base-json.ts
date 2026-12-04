import { type JsonRecord } from '../serialization.ts';
import { SHAPE_FORMULA_PATHS } from './shape-formula-paths.ts';
import { ShapeBase } from './shape-base.ts';
import { type ShapeBaseState } from './shape-base-state.ts';

export function shapeBaseBaseJSON(receiver: ShapeBase): JsonRecord {
  // Internal view of the original receiver; private fields and prototype methods remain on it.
  const state = receiver as unknown as ShapeBaseState;
    const out: JsonRecord = {};
    for (const key of ['alt', 'canPrint', 'allowRotate', 'showHandle', 'hyperlink'])
      if (state.flags[key] !== undefined) out[key] = state.flags[key];
    if (state.formulas.size) out.formulas = Object.fromEntries(state.formulas);
    if (state.geometryText.size) out.geometryText = Object.fromEntries(state.geometryText);
    const anchor = state.anchor;
    out.anchor = { ...anchor };
    out.size = { ...state.size };
    return out;
  }

export function shapeBaseApplyBaseJSON(receiver: ShapeBase, json: JsonRecord): void {
  // Internal view of the original receiver; private fields and prototype methods remain on it.
  const state = receiver as unknown as ShapeBaseState;
    for (const key of ['alt', 'canPrint', 'allowRotate', 'showHandle', 'hyperlink'])
      if (json[key] !== undefined) state.flags[key] = json[key];
    const formulas = json.formulas as Record<string, string> | undefined;
    if (formulas) for (const [key, value] of Object.entries(formulas)) if (SHAPE_FORMULA_PATHS.has(key)) state.formulas.set(key, String(value));
    const geometryText = json.geometryText as Record<string, string> | undefined;
    if (geometryText) for (const [key, value] of Object.entries(geometryText)) state.geometryText.set(key, String(value));
    const anchor = json.anchor as typeof state.anchor | undefined;
    if (anchor) state.anchor = { ...anchor };
    const size = json.size as { width: number; height: number } | undefined;
    if (size) state.size = { width: Number(size.width ?? 0), height: Number(size.height ?? 0) };
    state.bound = !!anchor;
    state.publish();
  }
