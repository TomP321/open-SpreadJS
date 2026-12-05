import {
  CalcArray,
  Value,
  ScalarValue,
  isReference,
  error,
  ErrorCode,
  isError,
  AreaRef,
  ReferenceValue,
} from './values.ts';
import { type EvalContext } from './evaluate-types.ts';

/** A loaded external-workbook range (`[Book1.xlsx]Sheet1!A1:B2`); its bounds
 * drive implicit intersection in scalar position, like internal references. */
export class ExternalRangeArray extends CalcArray {
  constructor(
    readonly bounds: { r1: number; c1: number; r2: number; c2: number },
    array: Value[][],
  ) {
    super(array);
  }
}

/** Resolves a reference in scalar position using implicit intersection. */
export function implicitIntersect(ctx: EvalContext, value: Value): ScalarValue {
  // The implicit-intersection operator preserves non-reference operands verbatim.
  if (!isReference(value)) return value as ScalarValue;
  const areas = value.areas;
  if (!areas.length) return error(ErrorCode.value);
  if (areas.length > 1) {
    // A union has no single implicit intersection cell unless exactly one
    // multi-cell area matches the formula position.
    const candidates: ScalarValue[] = [];
    for (const area of areas) {
      const resolved = intersectArea(ctx, area);
      if (!isError(resolved)) candidates.push(resolved);
    }
    if (candidates.length === 1) return candidates[0]!;
    return error(ErrorCode.value);
  }
  return intersectArea(ctx, areas[0]!);
}

function intersectArea(ctx: EvalContext, area: AreaRef): ScalarValue {
  if (area.r1 === area.r2 && area.c1 === area.c2)
    return ctx.host.getCellValue(area.sheet, area.r1, area.c1);
  if (area.r1 === area.r2) {
    if (ctx.col < area.c1 || ctx.col > area.c2) return error(ErrorCode.value);
    return ctx.host.getCellValue(area.sheet, area.r1, ctx.col);
  }
  if (area.c1 === area.c2) {
    if (ctx.row < area.r1 || ctx.row > area.r2) return error(ErrorCode.value);
    return ctx.host.getCellValue(area.sheet, ctx.row, area.c1);
  }
  return error(ErrorCode.value);
}

/** Intersection of two reference values (used by the space operator). */
export function intersectReferences(
  left: ReferenceValue,
  right: ReferenceValue,
): AreaRef[] {
  const result: AreaRef[] = [];
  for (const a of left.areas) {
    for (const b of right.areas) {
      if (a.sheet !== b.sheet) continue;
      const r1 = Math.max(a.r1, b.r1);
      const c1 = Math.max(a.c1, b.c1);
      const r2 = Math.min(a.r2, b.r2);
      const c2 = Math.min(a.c2, b.c2);
      if (r1 > r2 || c1 > c2) continue;
      result.push({ sheet: a.sheet, r1, c1, r2, c2 });
    }
  }
  return result;
}
