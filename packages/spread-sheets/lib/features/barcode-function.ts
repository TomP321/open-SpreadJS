import { Function as CalcFunctionObject } from '../calc/functions-api.ts';
import { BarcodeExValue, ErrorCode, raise } from '../calc/values.ts';
import { linearModuleString } from './barcode.ts';
import {
  barcodeArgsAccepted,
  barcodePaintSpec,
  barcodeRecord,
  LINEAR_SYMBOLOGIES,
  type BarcodeArgsSource,
  type BarcodeInfo,
} from './barcode-args.ts';
/** `Codabar` -> `CODABAR`: the encoder symbology key used by the paint record. */
const symbologyOf = (typeName: string): string => typeName.toUpperCase();

/** A direct `function.evaluate(a, b, ...)` call sees plain JavaScript values. */
function listArgs(values: unknown[]): BarcodeArgsSource {
  return {
    count: values.length,
    safe: (index: number) => values[index] ?? null,
  };
}

/** The calc-function object `createFunction()` hands out, evaluated like the `BC_*` formula. */
export class BarcodeFunction extends CalcFunctionObject {
  constructor(private readonly info: BarcodeInfo) {
    super(info.fnName, info.minimum, info.maxmum);
    // The trial's barcode function objects report an empty typeName.
    Object.defineProperty(this, 'typeName', {
      value: '',
      writable: true,
      enumerable: true,
      configurable: true,
    });
    const symbology = symbologyOf(info.type);
    const evaluate = (...values: unknown[]): BarcodeExValue => {
      const args = listArgs(values);
      const record = barcodeRecord(info.type, args);
      if (!barcodeArgsAccepted(info.type, record)) raise(ErrorCode.value);
      const spec = barcodePaintSpec(info.type, record);
      if (
        LINEAR_SYMBOLOGIES.includes(symbology) &&
        linearModuleString(spec) === null
      )
        raise(ErrorCode.value);
      return new BarcodeExValue(info.fnName, record);
    };
    Object.defineProperty(this, 'evaluate', {
      value: evaluate,
      writable: true,
      enumerable: true,
      configurable: true,
    });
  }

  override acceptsArray(index: number): boolean {
    return this.info.acceptsArrayArgIndex === index;
  }
}
