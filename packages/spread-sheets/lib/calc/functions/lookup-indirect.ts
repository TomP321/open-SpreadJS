import { Args, EvalContext } from '../evaluate.ts';
import { Value, error, ErrorCode } from '../values.ts';
import { parseAreaText, columnName } from './lookup-address.ts';
import { referenceFromArea } from './lookup-reference.ts';

export function indirectReference(args: Args, ctx: EvalContext): Value {
  const text = args.text(0);
  const a1 = args.isMissing(1) ? true : args.boolean(1);
  const trimmed = text.trim();
  if (!trimmed) return error(ErrorCode.ref);
  const sheetMatch = /^(?:'((?:[^']|'')+)'|([^!]+))!(.*)$/.exec(trimmed);
  let sheet = ctx.sheet;
  let address = trimmed;
  if (sheetMatch) {
    const name = sheetMatch[1]
      ? sheetMatch[1].replace(/''/g, "'")
      : sheetMatch[2]!;
    const found = ctx.host.sheetFromName(name.trim());
    if (!found) return error(ErrorCode.ref);
    sheet = found;
    address = sheetMatch[3]!;
  }
  const converted = a1 ? address : convertR1C1(address, ctx.row, ctx.col);
  if (converted === undefined) return error(ErrorCode.ref);
  const parsed = parseAreaText(converted);
  if (!parsed) return error(ErrorCode.ref);
  const { r1, c1, r2, c2, wholeRow, wholeCol } = parsed;
  if (wholeRow) {
    const start = Math.min(r1, r2),
      end = Math.max(r1, r2);
    if (start < 0 || end >= sheet.getRowCount()) return error(ErrorCode.ref);
    return referenceFromArea({
      sheet,
      r1: start,
      c1: 0,
      r2: end,
      c2: Math.max(0, sheet.getColumnCount() - 1),
      wholeRow: true,
    });
  }
  if (wholeCol) {
    const start = Math.min(c1, c2),
      end = Math.max(c1, c2);
    if (start < 0 || end >= sheet.getColumnCount()) return error(ErrorCode.ref);
    return referenceFromArea({
      sheet,
      r1: 0,
      c1: start,
      r2: Math.max(0, sheet.getRowCount() - 1),
      c2: end,
      wholeCol: true,
    });
  }
  if (r1 < 0 || c1 < 0 || r2 < r1 || c2 < c1) return error(ErrorCode.ref);
  return referenceFromArea({ sheet, r1, c1, r2, c2 });
}

function convertR1C1(
  text: string,
  row: number,
  col: number,
): string | undefined {
  const normalized = text.toUpperCase();
  const cell =
    /^R(\[(-?\d+)\]|(\d+))?C(\[(-?\d+)\]|(\d+))?(?::R(\[(-?\d+)\]|(\d+))?C(\[(-?\d+)\]|(\d+))?)?$/.exec(
      normalized,
    );
  if (!cell) return undefined;
  const parse = (
    bracket: string | undefined,
    absolute: string | undefined,
    base: number,
  ) => {
    if (absolute !== undefined) return Number(absolute) - 1;
    return base + (bracket !== undefined ? Number(bracket.slice(1, -1)) : 0);
  };
  const r1 = parse(cell[1], cell[3], row);
  const c1 = parse(cell[4], cell[6], col);
  const r2 = cell[7] !== undefined ? parse(cell[7], cell[9], row) : r1;
  const c2 = cell[10] !== undefined ? parse(cell[10], cell[12], col) : c1;
  return `${columnName(c1)}${r1 + 1}:${columnName(c2)}${r2 + 1}`;
}
