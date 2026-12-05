/** g(x) = prod_{i=1..degree}(x - 3^i) over GF(929), coefficients ascending (monic term omitted). */
export function pdf417Generator(degree: number): number[] {
  let poly = [1]; // ascending coefficients of the running product
  let pow = 1;
  for (let i = 1; i <= degree; i++) {
    pow = (pow * 3) % 929;
    const next = new Array<number>(poly.length + 1).fill(0);
    for (let j = 0; j < poly.length; j++) {
      next[j] -= poly[j] * pow;
      next[j + 1] += poly[j];
    }
    poly = next.map((v) => ((v % 929) + 929) % 929);
  }
  return poly.slice(0, degree); // ascending, drop the leading x^degree coefficient
}

/** Error-correction codewords for one PDF417 data stream (level 0..8). */
export function pdf417ErrorCorrection(data: number[], level: number): number[] {
  const k = pdf417EcCodewordCount(level);
  const gen = pdf417Generator(k);
  const e = new Array<number>(k).fill(0);
  for (const value of data) {
    const t1 = (value + e[k - 1]) % 929;
    for (let j = k - 1; j >= 1; j--)
      e[j] = (e[j - 1] + t1 * (929 - gen[j])) % 929;
    e[0] = (t1 * (929 - gen[0])) % 929;
  }
  return e.map((v) => (v === 0 ? 0 : 929 - v)).reverse();
}

/** Error-correction codeword count per level: 2^(level+1), levels 0..8. */
export const pdf417EcCodewordCount = (level: number): number =>
  1 << (Math.max(0, Math.min(8, level | 0)) + 1);
