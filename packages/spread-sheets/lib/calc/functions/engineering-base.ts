import { CalcError, error, ErrorCode } from '../values.ts';

export const BIN_BITS = 10;

export const OCT_BITS = 30;

export const HEX_BITS = 40;

function parseBase(text: string, base: number): number | undefined {
  // TASK 124 (measured): the trial parses the valid leading run of digits and stops at the
  // first character outside the base (HEX2DEC("foo") -> 15); no valid leading digit -> #VALUE!.
  const trimmed = text.trim().toUpperCase();
  if (!trimmed) return undefined;
  let digits = '';
  for (const ch of trimmed) {
    const code = ch.charCodeAt(0);
    let digit = -1;
    if (code >= 48 && code <= 57) digit = code - 48;
    else if (code >= 65 && code <= 90) digit = code - 55;
    if (digit < 0 || digit >= base) break;
    digits += ch;
  }
  if (!digits) return undefined;
  const value = parseInt(digits, base);
  return Number.isNaN(value) ? undefined : value;
}

/** TASK 124 (measured): parse an engineering base-text argument. A valid leading run of
 * digits parses (HEX2DEC("foo") -> 15); a text with no valid leading digit or more than the
 * Excel digit budget (10 digits) answers `#NUM!` (BIN2DEC("foo") -> #NUM!). The `#VALUE!`
 * answers for BIN2HEX("foo","bar") etc. come from converting `places` first. */
export function fromTwosComplement(
  text: string,
  base: number,
  bits: number,
): number | CalcError {
  const value = parseBase(text, base);
  if (value === undefined) return error(ErrorCode.num);
  const digits = text.replace(/^-/, '').length;
  if (digits > 10) return error(ErrorCode.num);
  const maximum = 2 ** bits;
  if (digits >= bits / Math.log2(base) && value >= maximum / 2)
    return value - maximum;
  return value;
}

function toBase(value: number, base: number, bits: number): string {
  if (value < 0) {
    const twoComplement = 2 ** bits + value;
    return twoComplement.toString(base).toUpperCase();
  }
  return value.toString(base).toUpperCase();
}

export function baseConvert(
  value: number,
  fromBase: number,
  toBaseValue: number,
  bits: number,
  places?: number,
): string | ReturnType<typeof error> {
  if (fromBase === 10) {
    if (!Number.isFinite(value) || !Number.isInteger(value))
      return error(ErrorCode.num);
    // TASK 124 (measured): a negative places answers #NUM! (DEC2BIN(0,-1) -> #NUM!).
    if (places !== undefined && places < 0) return error(ErrorCode.num);
    const limit = 2 ** (bits - 1);
    if (value < -limit || value >= limit) return error(ErrorCode.num);
    const text = toBase(Math.trunc(value), toBaseValue, bits);
    if (places !== undefined && value >= 0) return text.padStart(places, '0');
    return text;
  }
  const text = value.toString();
  const parsed = parseBase(text, fromBase);
  if (parsed === undefined) return error(ErrorCode.num);
  return parsed.toString(10);
}
