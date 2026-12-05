import type { ModuleGrid } from './barcode-types.ts';
/**
 * Deterministic module run-lengths for symbologies without a standard encoder
 * in this build. Each character contributes [bar, space] widths of 1..3 modules
 * derived from its code; both quiet ends use alternating guards so the result
 * reads as a barcode. Never presented as scanner-compatible.
 */
export function fallbackLinearModules(text: string): number[] {
  const run: number[] = [];
  const seed = (input: string, salt: number): number => {
    let h = 0x811c9dc5 ^ salt;
    for (let i = 0; i < input.length; i++) {
      h ^= input.charCodeAt(i);
      h = Math.imul(h, 0x01000193);
    }
    return h >>> 0;
  };
  run.push(2, 1, 2, 1); // start guard
  for (let i = 0; i < text.length; i++) {
    const value = seed(text[i], i);
    run.push(1 + (value % 3), 1 + ((value >> 2) % 3));
  }
  run.push(2, 1, 2); // stop guard
  return run;
}

/** Deterministic square matrix for PDF417 / DataMatrix placeholders. */
export function fallbackMatrix(text: string, size = 21): ModuleGrid {
  const grid = Array.from({ length: size }, (_, r) => {
    const row = new Uint8Array(size);
    for (let col = 0; col < size; col++) {
      const seed = (r * 31 + col * 17 + 7) >>> 0;
      let h = seed;
      for (let i = 0; i < text.length; i++)
        h = Math.imul(h ^ text.charCodeAt(i), 0x01000193) >>> 0;
      row[col] = h % 100 < 45 ? 1 : 0;
    }
    // Finder-like corners keep the visual identity of a matrix code.
    for (let col = 0; col < size; col++) {
      if (
        (r < 3 && col < 3) ||
        (r < 3 && col >= size - 3) ||
        (r >= size - 3 && col < 3)
      )
        row[col] = 1;
    }
    return row;
  });
  return grid;
}
