// @vitest-environment jsdom
/**
 * TASK 101 (2): GC.Spread.Sheets.Barcode — the namespace plus its eleven
 * symbology classes (stubs.json entries burned down). The trial declares no own
 * members on these classes (everything is inherited from SparklineEx), so each
 * entry gets a class test exercising the inherited contract through a live
 * instance: `name()`, `typeName`, `createFunction()`, `paint()`, JSON members.
 * Expected values are the trial's answers recorded by the TASK 46 black-box
 * probes (segments bc46d/bc46e/bc46k) — already implemented in
 * `features/barcode-ex.ts`; this test locks them per class.
 */
import { describe, expect, it } from 'vitest';
import { GC } from '../lib/main.ts';
import { SparklineEx } from '../lib/features/sparkline-ex.ts';

const BARCODE = GC.Spread.Sheets.Barcode as unknown as Record<
  string,
  new () => {
    typeName: string;
    name(): string | undefined;
    createFunction(): { name: string; minArgs: number; maxArgs: number } | null;
    paint(
      context: CanvasRenderingContext2D,
      value: unknown,
      x: number,
      y: number,
      width: number,
      height: number,
    ): void;
    toJSON(): Record<string, unknown>;
    fromJSON(settings: object): void;
    getBarcodeInfo(): {
      fnName: string;
      type: string;
      minimum: number;
      maxmum: number;
      properties: unknown[];
    };
  }
>;

const SYMBOLOGIES: [string, string][] = [
  ['Codabar', 'BC_CODABAR'],
  ['Code128', 'BC_CODE128'],
  ['Code39', 'BC_CODE39'],
  ['Code49', 'BC_CODE49'],
  ['Code93', 'BC_CODE93'],
  ['DataMatrix', 'BC_DATAMATRIX'],
  ['EAN13', 'BC_EAN13'],
  ['EAN8', 'BC_EAN8'],
  ['GS1_128', 'BC_GS1_128'],
  ['PDF417', 'BC_PDF417'],
  ['QRCode', 'BC_QRCODE'],
];

describe('Barcode namespace', () => {
  it('publishes BarcodeBase plus the eleven symbology classes and nothing else', () => {
    expect(Object.keys(BARCODE).sort()).toEqual(
      ['BarcodeBase', ...SYMBOLOGIES.map(([name]) => name)].sort(),
    );
    expect(typeof BARCODE.BarcodeBase).toBe('function');
  });
});

describe('Barcode symbology classes', () => {
  for (const [className, formula] of SYMBOLOGIES) {
    it(`${className}: SparklineEx subclass reporting ${formula} through the inherited members`, () => {
      const instance = new BARCODE[className]();
      expect(instance).toBeInstanceOf(SparklineEx);
      // `typeName` (own data field, empty on the trial) and `name()`.
      expect(instance.typeName).toBe('');
      expect(instance.name()).toBe(formula);
      // `createFunction()` -> the calc function object with the trial's arity.
      const fn = instance.createFunction();
      expect(fn, 'createFunction').not.toBeNull();
      expect(fn!.name).toBe(formula);
      // `getBarcodeInfo()` — the trial descriptor (own key spelling `maxmum` kept).
      const info = instance.getBarcodeInfo();
      expect(info.fnName).toBe(formula);
      expect(info.type).toBe(className);
      expect(info.minimum).toBe(fn!.minArgs);
      expect(info.maxmum).toBe(fn!.maxArgs);
      expect(Array.isArray(info.properties)).toBe(true);
      // `toJSON()`/`fromJSON()` work through the inherited SparklineEx members.
      const json = instance.toJSON();
      expect(json._name).toBe(formula);
      const copy = new BARCODE[className]();
      copy.fromJSON({ marker: 7 });
      expect((copy as Record<string, unknown>).marker).toBe(7);
      // `paint()` accepts a barcode record without throwing (the base contract).
      instance.paint(
        undefined as unknown as CanvasRenderingContext2D,
        undefined,
        0,
        0,
        10,
        10,
      );
    });
  }
  it('QRCode keeps the trial array-argument slot on its function object', () => {
    const fn = new BARCODE.QRCode().createFunction()!;
    const accepts = fn as unknown as { acceptsArray(index: number): boolean };
    expect(accepts.acceptsArray(9)).toBe(true);
    expect(accepts.acceptsArray(0)).toBe(false);
  });
});
