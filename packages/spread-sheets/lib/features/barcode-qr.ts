import type { ModuleGrid } from './barcode-types.ts';
import { qrData } from './barcode-qr-data.ts';
import { qrGrid } from './barcode-qr-grid.ts';
import { maskQrGrid } from './barcode-qr-mask.ts';
/**
 * Byte-mode QR encoder. `version` accepts 'auto' or 1..10. Returns the module
 * grid (1 = dark) or null when the payload exceeds version 10 capacity.
 */
export function encodeQR(
  text: string,
  level = 'L',
  versionInput: string | number = 'auto',
  maskInput: string | number = 'auto',
): { modules: ModuleGrid; version: number } | null {
  const data = qrData(text, level, versionInput);
  if (!data) return null;
  const { final, version, ecl } = data;
  const { grid, reserved } = qrGrid(version, final);
  return maskQrGrid(grid, reserved, version, ecl, maskInput);
}
