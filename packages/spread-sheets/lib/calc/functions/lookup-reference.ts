import { AreaRef, ReferenceValue, Value, error, ErrorCode } from '../values.ts';
import { Args, EvalContext } from '../evaluate.ts';

export function referenceFromArea(area: AreaRef): ReferenceValue {
  return new ReferenceValue([area]);
}

export function offsetReference(args: Args, _ctx: EvalContext): Value {
  const value = args.value(0);
  // TASK 124 (measured): OFFSET's base must be a reference (OFFSET(1,2,3) -> #VALUE!);
  // a 2-D multi-cell base answers #VALUE!, a 1-D multi-cell base answers #N/A.
  if (!(value instanceof ReferenceValue) || value.areas.length !== 1)
    return error(ErrorCode.value);
  const area = value.areas[0]!;
  if (area.r2 > area.r1 && area.c2 > area.c1) return error(ErrorCode.value);
  if (area.r2 > area.r1 || area.c2 > area.c1) return error(ErrorCode.na);
  const rows = Math.trunc(args.number(1));
  const cols = Math.trunc(args.number(2));
  const height = args.isMissing(3)
    ? area.r2 - area.r1 + 1
    : Math.trunc(args.number(3));
  const width = args.isMissing(4)
    ? area.c2 - area.c1 + 1
    : Math.trunc(args.number(4));
  if (height <= 0 || width <= 0) return error(ErrorCode.ref);
  const r1 = area.r1 + rows,
    c1 = area.c1 + cols;
  const r2 = r1 + height - 1,
    c2 = c1 + width - 1;
  if (r1 < 0 || c1 < 0) return error(ErrorCode.ref);
  return referenceFromArea({ sheet: area.sheet, r1, c1, r2, c2 });
}
