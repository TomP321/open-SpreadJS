import type { BarcodePaintSpec, ModuleGrid } from './barcode-types.ts';
import { encodeQR } from './barcode-qr.ts';
import { encodeDataMatrix } from './barcode-datamatrix.ts';
import { encodePDF417 } from './barcode-pdf417.ts';
/** Full QR/DataMatrix/PDF417 module grid (1 = dark) or null when the symbology is matrix-like but unsupported. */
export function matrixGrid(spec: BarcodePaintSpec): ModuleGrid | null {
  switch (spec.symbology) {
    case 'QRCODE': {
      const level =
        spec.errorLevel && 'LMQH'.includes(spec.errorLevel)
          ? spec.errorLevel
          : 'L';
      return (
        encodeQR(
          spec.data || '',
          level,
          spec.version ?? 'auto',
          spec.mask ?? 'auto',
        )?.modules ?? null
      );
    }
    // The trial answers `#VALUE!` for every measured DataMatrix symbol-size argument, so no
    // size reaches the paint record (features/barcode-args.ts).
    case 'DATAMATRIX':
      return encodeDataMatrix(spec.data || '');
    case 'PDF417': {
      const levelMap: Record<string, number> = { L: 1, M: 2, Q: 3, H: 4 };
      const level =
        spec.pdfLevel ??
        (spec.errorLevel && levelMap[spec.errorLevel] !== undefined
          ? levelMap[spec.errorLevel]
          : 2);
      return encodePDF417(spec.data || '', level, 1, {
        rows: spec.pdfRows,
        columns: spec.pdfColumns,
      });
    }
    default:
      return null;
  }
}
