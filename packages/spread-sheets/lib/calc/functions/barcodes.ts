/**
 * TASK 46 item 3: the built-in `BC_*` formula layer.
 *
 * The trial (its barcode add-on) keys the positional arguments by the property names its
 * own `getBarcodeInfo()` descriptor lists, and stores the arguments it was given verbatim
 * in the cell value: `{ text, color, backgroundColor, ..., type: "Codabar", isBarcode: true }`
 * inside a `SparklineExValue`-shaped record named `BC_CODABAR` (probe bc46p/bc46t).
 * Arguments the trial cannot use answer `#VALUE!`; those accepted/rejected combinations are
 * the measured ones, implemented in `features/barcode-args.ts`.
 */
import type { Args, BuiltinFunction } from '../evaluate.ts';
import { registerFunctions, raiseError } from '../evaluate.ts';
import {
  BarcodeExValue,
  CalcArray,
  ErrorCode,
  ReferenceValue,
  isError,
  raise,
} from '../values.ts';
import type { BarcodePaintSpec } from '../../features/barcode.ts';
import { linearModuleString } from '../../features/barcode.ts';
import {
  barcodePaintSpec,
  barcodeRecord,
  barcodeSpecFromArgs,
  infoForSymbology,
  LINEAR_SYMBOLOGIES,
  symbologyKey,
} from '../../features/barcode-args.ts';

export {
  BARCODE_INFOS,
  barcodeArgsAccepted,
  barcodePaintSpec,
  barcodePaintValue,
  barcodeRecord,
  barcodeSpecFromArgs,
  infoForSymbology,
  LINEAR_SYMBOLOGIES,
  symbologyKey,
} from '../../features/barcode-args.ts';
export type { BarcodeInfo } from '../../features/barcode-args.ts';

const BARCODE_TYPES = [
  'QRCODE',
  'EAN13',
  'EAN8',
  'CODABAR',
  'CODE39',
  'CODE93',
  'CODE128',
  'GS1_128',
  'CODE49',
  'PDF417',
  'DATAMATRIX',
];

/**
 * Parse a `BC_*` argument list into the trial's stored record and our paint record.
 * `null` when the trial answers `#VALUE!` for the same call.
 */
export function barcodeParse(
  symbology: string,
  args: Args,
): {
  name: string;
  record: Record<string, unknown>;
  spec: BarcodePaintSpec;
} | null {
  const parsed = barcodeSpecFromArgs(symbology, args);
  if (!parsed) return null;
  // TASK 124 (measured): a `0`/empty payload answers #VALUE! for EAN13 and PDF417
  // (BC_PDF417(0,-1,1e10,0.5) -> #VALUE!, BC_EAN13(0,-1,...) -> #VALUE!) while EAN8 accepts
  // single numeric digits (BC_EAN8(1,2,3) and BC_EAN8(0,-1,...) -> object) and EAN13 accepts
  // a single non-zero digit (BC_EAN13(1,2,3) -> object).
  const payload = String(parsed.spec.data ?? '');
  if (
    (symbology === 'EAN13' || symbology === 'PDF417') &&
    (payload === '' || payload === '0')
  )
    return null;
  const singleDigit = /^[0-9]$/.test(payload);
  const singleDigitPass =
    singleDigit && (symbology === 'EAN8' || symbology === 'EAN13');
  // The trial rejects payloads its encoder cannot build (`BC_CODABAR("HELLO")` -> `#VALUE!`,
  // `BC_CODABAR("12345678")` paints); the linear payload check happens in the encoders.
  if (
    LINEAR_SYMBOLOGIES.includes(parsed.spec.symbology) &&
    linearModuleString(parsed.spec) === null &&
    !singleDigitPass
  )
    return null;
  return {
    name: infoForSymbology(symbology)?.fnName ?? `BC_${symbology}`,
    ...parsed,
  };
}

/** Paint defaults of a trial argument list (dialog/cell-type path). */
export function barcodeSpec(symbology: string, args: Args): BarcodePaintSpec {
  const parsed = barcodeSpecFromArgs(symbology, args);
  if (parsed) return parsed.spec;
  const info = infoForSymbology(symbology);
  return barcodePaintSpec(
    info?.type ?? symbologyKey(symbology),
    barcodeRecord(info?.type ?? symbologyKey(symbology), args),
  );
}

export const BARCODE_FUNCTIONS: BuiltinFunction[] = BARCODE_TYPES.map(
  (symbology) => ({
    name: `BC_${symbology}`,
    min: 1,
    max: 16,
    evaluate(args) {
      // TASK 124 (measured): multi-cell reference payload arguments answer #VALUE!; a
      // single-cell reference is scalarized and its error propagates (BC_CODE39(D1,1,2) -> #DIV/0!).
      const raw = args.safe(0);
      if (raw instanceof ReferenceValue) {
        const areas = raw.areas;
        if (
          areas.length !== 1 ||
          areas[0]!.r2 > areas[0]!.r1 ||
          areas[0]!.c2 > areas[0]!.c1
        )
          raise(ErrorCode.value);
        const area = areas[0]!;
        const cell = area.sheet._fastValue?.(area.r1, area.c1);
        if (isError(cell)) raiseError(cell);
      } else if (raw instanceof CalcArray) {
        if (raw.rowCount > 1 && raw.colCount > 1) raise(ErrorCode.value);
      } else if (isError(raw)) raiseError(raw);
      const parsed = barcodeParse(symbology, args);
      if (!parsed) raise(ErrorCode.value);
      return new BarcodeExValue(parsed.name, parsed.record);
    },
  }),
);

/**
 * TASK 72: register the `BC_*` formula layer with the calculation engine.
 *
 * Black-box measurement on the 19.2.5 trial (apps/compare core-only page +
 * the reference `spread-sheets-barcode` package loaded as a script): the core-only workbook evaluates
 * `BC_QRCODE("hello")` to `#NAME?`, and after the barcode add-in package is loaded a
 * workbook evaluates it to its `SparklineExValue` record. The functions therefore belong
 * to the add-in's load, not to the core. Our core keeps the implementation bundled but
 * no longer registers it from the engine entry; whoever ships the add-in feature (the
 * Designer, and the unit tests that exercise `BC_*`) calls this once, which is our
 * equivalent of loading the reference `spread-sheets-barcode` package. Idempotent.
 */
export function registerBarcodeFunctions(): void {
  registerFunctions(BARCODE_FUNCTIONS);
}
