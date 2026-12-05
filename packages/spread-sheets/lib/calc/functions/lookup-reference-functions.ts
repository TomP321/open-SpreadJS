import { define, type DefinedFunction } from './common.ts';
import { offsetReference } from './lookup-reference.ts';
import { indirectReference } from './lookup-indirect.ts';
import { error, ErrorCode } from '../values.ts';
import { columnName } from './lookup-address.ts';

export const LOOKUP_REFERENCE_FUNCTIONS: DefinedFunction[] = [
  define('OFFSET', 3, 5, (args, ctx) => offsetReference(args, ctx), {
    volatile: true,
  }),
  define('INDIRECT', 1, 2, (args, ctx) => indirectReference(args, ctx), {
    volatile: true,
  }),
  define('ADDRESS', 2, 5, (args) => {
    const row = Math.trunc(args.number(0));
    const col = Math.trunc(args.number(1));
    if (row < 1 || col < 1) return error(ErrorCode.value);
    let absType = args.isMissing(2) ? 1 : Math.trunc(args.number(2));
    if (absType < 1 || absType > 4) absType = 1;
    const a1 = args.isMissing(3) ? true : args.boolean(3);
    const sheet = args.isMissing(4) ? '' : args.text(4);
    let address: string;
    if (a1) {
      const colAbs = absType === 1 || absType === 3;
      const rowAbs = absType === 1 || absType === 2;
      address = `${colAbs ? '$' : ''}${columnName(col - 1)}${rowAbs ? '$' : ''}${row}`;
    } else {
      const colAbs = absType === 1 || absType === 3;
      const rowAbs = absType === 1 || absType === 2;
      address = `R${rowAbs ? '' : '['}${rowAbs ? row : row}${rowAbs ? '' : ']'}C${colAbs ? '' : '['}${colAbs ? col : col}${colAbs ? '' : ']'}`;
      // R1C1 absolute style: R2C3 / R2C[3]; relative uses brackets.
      address = `R${rowAbs ? String(row) : `[${row}]`}C${colAbs ? String(col) : `[${col}]`}`;
    }
    if (!sheet) return address;
    return /^[A-Za-z_][A-Za-z0-9_.]*$/.test(sheet)
      ? `${sheet}!${address}`
      : `'${sheet.replace(/'/g, "''")}'!${address}`;
  }),
];
