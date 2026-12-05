import type { DesignerApi as Designer } from '../designer-api.ts';
import type { GC } from '@mescius/spread-sheets';

/** The workbook view with the IO add-in methods, typed loosely on purpose:
 *  the add-in owns those members and may be absent (feature detection). */
type IoWorkbook = GC.Spread.Sheets.Workbook & {
  open?: (
    file: Blob,
    success?: (o?: unknown) => void,
    error?: (e: unknown) => void,
    options?: Record<string, unknown>,
  ) => void;
  import?: (
    file: Blob,
    success?: (o?: unknown) => void,
    error?: (e: unknown) => void,
    options?: Record<string, unknown>,
  ) => void;
  export?: (
    success?: (blob: Blob) => void,
    error?: (e: unknown) => void,
    options?: Record<string, unknown>,
  ) => void;
  save?: (
    success?: (blob: Blob) => void,
    error?: (e: unknown) => void,
    options?: Record<string, unknown>,
  ) => void;
  savePDF?: (
    success: (blob: Blob) => void,
    error?: (e: unknown) => void,
    options?: Record<string, unknown>,
    sheetIndex?: number,
  ) => void;
};

export function ioWorkbook(d: Designer): IoWorkbook {
  // The add-in accepts Blob and option records beyond the core's narrower method signatures.
  return d.getWorkbook() as IoWorkbook;
}

/** True when the IO add-in's workbook methods are available. */
export function hasIoPlugin(d: Designer): boolean {
  const wb = ioWorkbook(d);
  return typeof wb.open === 'function' && typeof wb.import === 'function';
}
