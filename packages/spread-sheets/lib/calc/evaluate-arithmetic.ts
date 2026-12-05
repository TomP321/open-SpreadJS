import {
  ScalarValue,
  parseNumberText,
  normalizeNumber,
  raise,
  ErrorCode,
  dateToSerial,
  CalcError,
  raiseError,
  numberToText,
  SparklineExValue,
  BarcodeExValue,
  ImageExValue,
  isError,
  error,
} from './values.ts';

export function unaryPlus(value: ScalarValue): ScalarValue {
  if (typeof value === 'string') {
    const parsed = parseNumberText(value);
    return parsed === undefined ? value : normalizeNumber(parsed);
  }
  return value;
}

export function arithmeticNumber(value: ScalarValue): number {
  if (value === null) return 0;
  if (typeof value === 'number') return value;
  if (typeof value === 'boolean') return value ? 1 : 0;
  if (typeof value === 'string') {
    const parsed = parseNumberText(value);
    if (parsed === undefined) raise(ErrorCode.value);
    return parsed;
  }
  if (value instanceof Date) return dateToSerial(value);
  if (value instanceof CalcError) raiseError(value);
  raise(ErrorCode.value);
}

export function textOf(value: ScalarValue): string {
  if (value === null) return '';
  if (typeof value === 'string') return value;
  if (typeof value === 'boolean') return value ? 'TRUE' : 'FALSE';
  if (typeof value === 'number') return numberToText(value);
  if (value instanceof Date) return numberToText(dateToSerial(value));
  if (
    value instanceof SparklineExValue ||
    value instanceof BarcodeExValue ||
    value instanceof ImageExValue
  )
    return '';
  if (isError(value)) raiseError(value);
  raise(ErrorCode.value);
}

export function excelPower(base: number, exponent: number): number | CalcError {
  if (base === 0 && exponent === 0) return error(ErrorCode.num);
  if (base === 0 && exponent < 0) return error(ErrorCode.div0);
  if (base < 0 && !Number.isInteger(exponent)) {
    const inverse = 1 / exponent;
    const rounded = Math.round(inverse);
    if (Math.abs(inverse - rounded) < 1e-9 && Math.abs(rounded % 2) === 1) {
      return -Math.pow(-base, exponent);
    }
    return error(ErrorCode.num);
  }
  return Math.pow(base, exponent);
}
