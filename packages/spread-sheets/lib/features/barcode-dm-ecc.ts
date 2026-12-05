const DM_EXP = new Uint8Array(512);
const DM_LOG = new Uint8Array(256);
{
  let x = 1;
  for (let i = 0; i < 255; i++) {
    DM_EXP[i] = x;
    DM_LOG[x] = i;
    x <<= 1;
    if (x & 0x100) x ^= 0x12d;
  }
  for (let i = 255; i < 512; i++) DM_EXP[i] = DM_EXP[i - 255];
}
const dmMul = (a: number, b: number): number =>
  a === 0 || b === 0 ? 0 : DM_EXP[DM_LOG[a] + DM_LOG[b]];

/** Reed-Solomon generator of degree `degree`: prod_{i=1..degree} (x - 2^i), descending coefficients. */
export function dmGenerator(degree: number): number[] {
  let poly = [1];
  for (let i = 1; i <= degree; i++) {
    const next = new Array<number>(poly.length + 1).fill(0);
    for (let j = 0; j < poly.length; j++) {
      next[j] ^= poly[j];
      next[j + 1] ^= dmMul(poly[j], DM_EXP[i]);
    }
    poly = next;
  }
  return poly;
}

export const dmEncodeBlock = (data: number[], ecLength: number): number[] => {
  const gen = dmGenerator(ecLength);
  const remainder = new Array<number>(ecLength).fill(0);
  for (const byte of data) {
    const factor = byte ^ remainder[0];
    remainder.shift();
    remainder.push(0);
    if (factor !== 0)
      for (let i = 0; i < ecLength; i++)
        remainder[i] ^= dmMul(gen[i + 1], factor);
  }
  return remainder;
};
