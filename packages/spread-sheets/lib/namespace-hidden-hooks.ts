import { colorFormula } from './features/formula-color.ts';
import { setGeneralFitLog } from './general-fit.ts';
import { parseCsvField } from './csv.ts';
import { GeneralFormatter } from './formatter.ts';
import { registerBarcodeFunctions } from './calc/functions/barcodes.ts';
import { setDesignerSerializationMode } from './serialization-mode.ts';

export function installNamespaceHooks(sheets: object): void {
  // The `BC_*` barcode formula layer ships as an add-in feature: the trial registers it when the
  // separate package `@mescius/spread-sheets-barcode` loads, never from the core (core-only builds
  // answer `#NAME?`, TASK 72). It is NOT part of the declared public surface, so the add-in reaches
  // this hidden, non-enumerable hook on whatever core namespace it finds — the ESM import, the CJS
  // require or `window.GC` for the UMD page. Idempotent; consumers that bundle the barcode feature
  // (our Designer, the `@sheetsmith/spread-sheets-barcode` add-in) call it once at load.
  Object.defineProperty(sheets, '_registerBarcodeFunctions', {
    value: registerBarcodeFunctions,
    enumerable: false,
    configurable: true,
    writable: true,
  });
  // TASK 91: the Designer formula bar colourises its text with the SAME tokenizer as the cell
  // editor and `FormulaTextBox` (features/formula-color.ts), so the colouring of a selected
  // formula matches the editor exactly. Hidden, non-enumerable internal hook (not part of the
  // public contract); returns the `colorFormula` segments for a text.
  Object.defineProperty(sheets, '_formulaColorSegments', {
    value: (text: string) => colorFormula(text).segments,
    enumerable: false,
    configurable: true,
    writable: true,
  });
  // TASK 91: the Designer formula bar shows a non-formula cell's value as its `General` text —
  // `String(value)` with the culture's separators, `TRUE`/`FALSE`, dates like the sheet paints
  // them — regardless of the cell's own formatter (the trial shows the raw `250` for a `#,##0.00`
  // cell). Hidden internal hook (not part of the public contract).
  Object.defineProperty(sheets, '_generalText', {
    value: (value: unknown) => new GeneralFormatter('General').format(value),
    enumerable: false,
    configurable: true,
    writable: true,
  });
  // TASK 128: full CSV field conversion (culture-aware `General` parse plus the number format
  // percent / grouped / exponent cells). Hidden internal hook for the IO add-in.
  Object.defineProperty(sheets, '_csvParseField', {
    value: (raw: string) => parseCsvField(raw),
    enumerable: false,
    configurable: true,
    writable: true,
  });
  // TASK 91: opt-in recorder of the fitted `General` texts the renderer actually paints (see
  // general-fit.ts). Hidden internal hook for the Designer-compare text gate; disabled = free.
  Object.defineProperty(sheets, '_generalFitLog', {
    value: (on?: boolean) => setGeneralFitLog(on !== false),
    enumerable: false,
    configurable: true,
    writable: true,
  });
  // The trial ships a second core build inside the Designer bundle whose serialiser is more
  // eager (default printInfo, empty pivotCaches, shared-formula coalescing, materialised
  // allowCellOverflow — TASK 75). Our single core switches to that behaviour while the
  // Designer package is installed, through this hidden hook (same pattern as the barcode one).
  Object.defineProperty(sheets, '_setDesignerSerialization', {
    value: setDesignerSerializationMode,
    enumerable: false,
    configurable: true,
    writable: true,
  });
}
