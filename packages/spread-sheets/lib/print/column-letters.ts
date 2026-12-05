/** A1 column letters for a zero-based index. */
export function colLetters(index: number): string {
  let letters = '',
    n = index;
  for (; n >= 0; n = Math.floor(n / 26) - 1)
    letters = String.fromCharCode(65 + (n % 26)) + letters;
  return letters;
}
