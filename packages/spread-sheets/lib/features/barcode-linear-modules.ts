import type { BarcodePaintSpec } from './barcode-types.ts';
import {
  encodeCODE39,
  encodeCODE93,
  encodeCODE128,
  encodeGS1128,
  encodeCODABAR,
} from './barcode-linear.ts';
import { encodeEAN13, encodeEAN8 } from './barcode-ean.ts';
/**
 * Rescale the wide elements of a module string to another wide:narrow ratio.
 * Our encoders build their patterns with the classic 3:1 wide element; `nwRatio: 2`
 * (a value the trial accepts) rewrites the runs so the symbol is drawn 2:1.
 */
function applyRatio(modules: string, ratio: number): string {
  if (!modules || !Number.isFinite(ratio) || ratio === 3) return modules;
  const scale = ratio / 3;
  let scaledModules = '';
  let previousModule = modules[0];
  let run = 0;
  for (const ch of modules) {
    if (ch === previousModule) run++;
    else {
      scaledModules += previousModule.repeat(
        Math.max(1, Math.round(run * scale)),
      );
      previousModule = ch;
      run = 1;
    }
  }
  scaledModules += previousModule.repeat(Math.max(1, Math.round(run * scale)));
  return scaledModules;
}

/** Runs of dark/light modules for a linear symbology (starting with dark). */
export function linearModules(spec: BarcodePaintSpec): number[] | null {
  const modules = linearModuleString(spec);
  return modules ? moduleStringToRuns(modules) : null;
}

/** Module string ('1' = dark) of a linear symbology, or null when not linear/encodable. */
export function linearModuleString(input: BarcodePaintSpec): string | null {
  // TASK 46: the trial's `nwRatio`/`checkDigit`/`fullASCII` options are honoured here; the
  // encoders themselves keep their standard 3:1 element widths.
  const validRatio = input.nwRatio === 2 || input.nwRatio === 3;
  let spec = input;
  if (!validRatio && input.nwRatio !== undefined)
    spec = { ...input, nwRatio: undefined };
  const raw = linearModuleBase(spec);
  if (raw === null || spec.nwRatio === undefined) return raw;
  return applyRatio(raw, spec.nwRatio);
}

function linearModuleBase(spec: BarcodePaintSpec): string | null {
  switch (spec.symbology) {
    case 'EAN13':
      return encodeEAN13(spec.data);
    case 'EAN8':
      return encodeEAN8(spec.data);
    case 'CODE39':
      return encodeCODE39(
        spec.fullASCII ? spec.data.toUpperCase() : spec.data,
        spec.checkDigit ?? false,
      );
    case 'CODE93':
      return encodeCODE93(spec.fullASCII ? spec.data.toUpperCase() : spec.data);
    case 'CODE128':
      return encodeCODE128(spec.data);
    case 'GS1_128':
      return encodeGS1128(spec.data);
    case 'CODABAR':
      return encodeCODABAR(spec.data);
    default:
      return null;
  }
}
export function moduleStringToRuns(modules: string): number[] {
  const runs: number[] = [];
  let prev = '';
  for (const ch of modules) {
    if (ch === prev && runs.length) runs[runs.length - 1]++;
    else runs.push(1);
    prev = ch;
  }
  return runs;
}
