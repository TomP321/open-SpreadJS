import { Args } from '../evaluate.ts';
import {
  Value,
  error,
  ErrorCode,
  ReferenceValue,
  CalcArray,
} from '../values.ts';
import { define, type DefinedFunction } from './common.ts';

/** TASK 124: stand-in for the trial's preview data-model objects (OBJECT/ORDERBY/... results). */
export class PreviewValue {
  public constructor(
    public readonly kind: string,
    public readonly data: unknown,
  ) {}
}

/** ORDERBY/PARTITIONBY measured: getValue answers a plain array with one object per argument. */
function previewSpill(kind: string, args: Args): Value {
  const items: unknown[] = [];
  for (let index = 0; index < args.count; index++)
    items.push(new PreviewValue(kind, args.value(index)));
  // Preview spills deliberately return a plain array, outside the scalar Value model.
  return items as unknown as Value;
}

export const TABLE_INTERNAL_PREVIEW_FUNCTIONS: DefinedFunction[] = [
  // Table-object helpers (OBJECT/ORDER*/PARTITIONBY/WINDOWDEF/...): TASK 124 measured —
  // outside the data-model feature the trial still answers with internal preview objects
  // (ORDERASC(anything) -> object, ORDERBY/PARTITIONBY spill one object per argument).
  define('OBJECT', 2, 255, (args) => {
    // measured: odd argument count or any reference/array argument answers #N/A.
    if (args.count % 2 !== 0) return error(ErrorCode.na);
    for (let index = 0; index < args.count; index++) {
      const value = args.value(index);
      if (value instanceof ReferenceValue || value instanceof CalcArray)
        return error(ErrorCode.na);
    }
    const entries: Record<string, unknown> = {};
    for (let index = 0; index < args.count; index += 2)
      entries[String(args.value(index))] = args.value(index + 1);
    return new PreviewValue('OBJECT', entries);
  }),
  define(
    'ORDERASC',
    1,
    1,
    (args) => new PreviewValue('ORDERASC', args.value(0)),
  ),
  define(
    'ORDERDESC',
    1,
    1,
    (args) => new PreviewValue('ORDERDESC', args.value(0)),
  ),
  define('ORDERBY', 1, 255, (args) => previewSpill('ORDERBY', args)),
  define('PARTITIONBY', 1, 255, (args) => previewSpill('PARTITIONBY', args)),
  define(
    'WINDOWDEF',
    1,
    3,
    (args) => new PreviewValue('WINDOWDEF', args.count),
  ),
  define('WINDOWOVERDECONSTRUCT', 1, 4, (args) => {
    // measured: text arguments answer #VALUE!, everything else (references and errors included) an object.
    for (let index = 0; index < args.count; index++)
      if (typeof args.value(index) === 'string') return error(ErrorCode.value);
    return new PreviewValue('WINDOWOVERDECONSTRUCT', args.count);
  }),
];
