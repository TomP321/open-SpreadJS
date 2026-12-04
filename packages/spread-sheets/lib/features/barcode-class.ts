import { Function as CalcFunctionObject } from '../calc/functions-api.ts';
import { asRecord } from '../object-access.ts';
import { BarcodeExValue } from '../calc/values.ts';
import { drawBarcode } from './barcode.ts';
import { BARCODE_INFOS, barcodePaintSpec, type BarcodeInfo } from './barcode-args.ts';
import { SparklineExBase, type SparklineExObject } from './sparkline-ex.ts';
import { BarcodeFunction } from './barcode-function.ts';
/** Returns the argument descriptor for this symbology, or null for the base; the property list is copied on each call. */
function barcodeInfo(this: SparklineExObject): BarcodeInfo | null {
  const key = typeNameOf(this);
  const info = key ? BARCODE_INFOS[key] : undefined;
  // A fresh copy per call, like the trial descriptor.
  return info ? { ...info, properties: [...info.properties] } : null;
}

/** Creates a standalone calculation function without registering a worksheet formula; returns null on the base. */
function createFunction(this: SparklineExObject): CalcFunctionObject | null {
  const info = barcodeInfo.call(this);
  return info ? new BarcodeFunction(info) : null;
}

/** Draws a stored barcode value or a record marked isBarcode in canvas pixel coordinates. Invalid records are ignored; unencodable symbols can use a visual placeholder. */
function paint(this: SparklineExObject, context: CanvasRenderingContext2D, value: unknown, x: number, y: number, width: number, height: number): void {
  let record: Record<string, unknown> | null = null;
  if (value instanceof BarcodeExValue) record = value.value;
  else if (value && typeof value === 'object' && asRecord(value).isBarcode === true) record = asRecord(value);
  if (!record || typeof record.type !== 'string') return;
  drawBarcode(context, barcodePaintSpec(record.type, record), x, y, width, height);
}

/** Class -> descriptor key; kept off the classes so `Object.keys(class)` stays empty (trial). */
const classType = new WeakMap<object, string>();

/** The descriptor key (`Codabar`) an instance belongs to. */
const typeNameOf = (instance: SparklineExObject): string | undefined => {
  const own = typeof instance.barcodeType === 'string' ? instance.barcodeType : undefined;
  return own ?? classType.get(Object.getPrototypeOf(instance));
};

/** Common runtime base of barcode sparkline extensions. It has no calculation function or descriptor until specialized for a symbology. */
export function BarcodeExBase(this: SparklineExObject): void {
  SparklineExBase.call(this);
}
BarcodeExBase.prototype = Object.create(SparklineExBase.prototype);
Object.defineProperty(BarcodeExBase.prototype, 'constructor', { value: BarcodeExBase, writable: true, enumerable: false, configurable: true });
for (const [key, member] of Object.entries({ createFunction, getBarcodeInfo: barcodeInfo, paint }))
  Object.defineProperty(BarcodeExBase.prototype, key, { value: member, writable: true, enumerable: false, configurable: true });

/** A symbology class: the trial layout owns `getBarcodeInfo` on its prototype. */
export interface BarcodeClass {
  new (): SparklineExObject;
  prototype: SparklineExObject;
}

/** Prototype-wiring seam: an ES5 function typed as its JS constructor (trial emits classes this way). */
// TypeScript cannot express the construct signature of this callable function; the prototype is wired below.
export const asClass = (fn: (this: SparklineExObject) => void): BarcodeClass => fn as unknown as BarcodeClass;

export function barcodeClass(typeName: string): BarcodeClass {
  const info = BARCODE_INFOS[typeName]!;
  const ctor = asClass(function (this: SparklineExObject) {
    // `SparklineEx`'s own constructor runs `createFunction()` and stores the created
    // function's name, so `name()` reports `BC_<TYPE>` like on the trial.
    BarcodeExBase.call(this);
    Object.defineProperty(this, 'barcodeType', { value: typeName, writable: true, enumerable: false, configurable: true });
  });
  // Object.create inherits the SparklineEx members at runtime but its return type does not describe them.
  ctor.prototype = Object.create(BarcodeExBase.prototype) as SparklineExObject;
  Object.defineProperty(ctor.prototype, 'constructor', { value: ctor, writable: true, enumerable: false, configurable: true });
  Object.defineProperty(ctor.prototype, 'getBarcodeInfo', {
    value: () => ({ ...info, properties: [...info.properties] }),
    writable: true,
    enumerable: false,
    configurable: true,
  });
  // `SparklineEx`'s constructor calls `createFunction()`; the mapping lets it find the
  // symbology (and therefore the `BC_<TYPE>` name) without a class static.
  classType.set(ctor.prototype, typeName);
  return ctor;
}
