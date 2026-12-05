/*
 * Data Matrix ECC 200 (square symbols), implemented from the public
 * ISO/IEC 16022:2000(E) specification: ASCII encodation (Annex B, digits
 * compressed in pairs, characters 128..255 via Upper Shift 235, with a
 * Base 256 (UTF-8, Annex P randomized) fallback for higher code points),
 * Annex E Reed-Solomon over GF(256) with modulus x^8+x^5+x^3+x^2+1 (0x12D)
 * and generator g(x) = (x-2)(x-2^2)...(x-2^ec), Annex X codeword placement
 * ("Utah" template plus the four corner treatments and the fixed-pattern
 * bottom-right special case) and the standard square symbol-size table
 * (10x10 up to 120x120).
 */
import { DM_TABLE } from './barcode-dm-sizes.ts';
import { dmEncodeBlock } from './barcode-dm-ecc.ts';
import {
  asciiCodewords,
  base256Codewords,
  padCodewords,
} from './barcode-dm-codewords.ts';
import { dmPlace, dmSymbol } from './barcode-dm-symbol.ts';
export type DMGrid = Uint8Array[];
export { dmGenerator } from './barcode-dm-ecc.ts';
export {
  randomize255State,
  randomize253State,
  padCodewords,
} from './barcode-dm-codewords.ts';
export { dmPlacementOrder } from './barcode-dm-placement.ts';
export { dmPlace } from './barcode-dm-symbol.ts';
export { dmReadCodewords } from './barcode-dm-read.ts';
/** Encode `text` into a full square ECC 200 grid (with finder), null if it does not fit 120x120. */
export function encodeDataMatrix(text: string): DMGrid | null {
  if (!text) return null;
  let cw = asciiCodewords(text);
  if (!cw) cw = base256Codewords(text);
  if (!cw) return null;
  const entry = DM_TABLE.find((size) => cw!.length <= size.data);
  if (!entry) return null;
  const padded = padCodewords(cw, entry.data);
  const stream = [...padded];
  if (entry.blocks === 1) {
    stream.push(...dmEncodeBlock(padded, entry.ec));
  } else {
    const ecBlocks: number[][] = [];
    for (let b = 0; b < entry.blocks; b++) {
      const block: number[] = [];
      for (let i = b; i < padded.length; i += entry.blocks)
        block.push(padded[i]);
      ecBlocks.push(dmEncodeBlock(block, Math.floor(entry.ec / entry.blocks)));
    }
    for (let i = 0; i < Math.floor(entry.ec / entry.blocks); i++)
      for (const block of ecBlocks) stream.push(block[i]);
  }
  const side = Math.floor(Math.sqrt(entry.regions));
  const n = entry.region * side;
  return dmSymbol(dmPlace(stream, n), entry.region);
}
