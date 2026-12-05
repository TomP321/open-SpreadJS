import type {
  SparklineExObject,
  SparklineExConstructor,
} from './sparkline-ex-types.ts';
import { sparklineExMembers } from './sparkline-ex-members.ts';
/** The ES5 base constructor (also used directly by the barcode classes' prototype chain). */
export function SparklineExBase(this: SparklineExObject): void {
  this.typeName = '';
  // Constructor statics are assigned dynamically and may be absent on user subclasses.
  const own = (this.constructor as { sparklineFunctionName?: string })
    .sparklineFunctionName;
  if (own) this._name = own;
  else {
    // User subclasses define `createFunction` on their prototype: the trial
    // stores the created function's name on the instance (`name()` reports it).
    const fn = this.createFunction?.();
    if (fn && typeof fn.name === 'string' && fn.name) this._name = fn.name;
  }
}
// `typeName` is a declared data property: keep a real own descriptor on the
// prototype so the fallback installer leaves it alone, and let every instance
// own its own value (trial shape).
Object.defineProperty(SparklineExBase.prototype, 'typeName', {
  value: '',
  writable: true,
  enumerable: false,
  configurable: true,
});
for (const [key, member] of Object.entries(sparklineExMembers))
  Object.defineProperty(SparklineExBase.prototype, key, {
    value: member,
    writable: true,
    enumerable: false,
    configurable: true,
  });
/** Prototype-wiring seam: an ES5 function typed as its JS constructor (trial emits classes this way). */
const asCtor = (
  fn: ((this: SparklineExObject) => void) & { prototype: unknown },
): SparklineExConstructor => fn as unknown as SparklineExConstructor;

/**
 * Costruttore base per minigrafici da formula ed estensioni personalizzate del workbook.
 * Ridefinisci createFunction e paint per i grafici personalizzati; la base da sola non espone funzioni di calcolo e non disegna nulla.
 * Le sottoclassi predefinite producono record di formula che il renderer delle celle disegna indipendentemente dal metodo paint ereditato.
 * Solo le istanze registrate con typeName non vuoto sono incluse nel JSON del workbook.
 */
export const SparklineEx = asCtor(SparklineExBase);

/** A built-in subclass: same members, own prototypes (trial layout), own formula name. */
export function sparklineClass(
  functionName: string,
  statics: Record<string, unknown> = {},
): SparklineExConstructor {
  const ctor = asCtor(function (this: SparklineExObject) {
    SparklineExBase.call(this);
  });
  // The base prototype receives the SparklineEx methods via property descriptors.
  ctor.prototype = Object.create(
    SparklineExBase.prototype,
  ) as SparklineExObject;
  Object.defineProperty(ctor.prototype, 'constructor', {
    value: ctor,
    writable: true,
    enumerable: false,
    configurable: true,
  });
  for (const [key, member] of Object.entries(sparklineExMembers))
    Object.defineProperty(ctor.prototype, key, {
      value: member,
      writable: true,
      enumerable: false,
      configurable: true,
    });
  ctor.sparklineFunctionName = functionName;
  Object.assign(ctor, statics);
  return ctor;
}
