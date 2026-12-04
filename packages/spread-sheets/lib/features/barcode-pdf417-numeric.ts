/** Numeric compaction: digit runs of up to 44 digits as "1"+digits in base 900 (ISO 15438 5.4.4). */
export function numericCodewords(digits: string): number[] {
  const out: number[] = [];
  for (let i = 0; i < digits.length; i += 44) {
    let number = '1' + digits.slice(i, Math.min(i + 44, digits.length));
    const words: number[] = [];
    while (Number(number) > 0 || (number.length > 1 && number !== '0')) {
      let remainder = 0;
      let quotient = '';
      let started = false;
      for (const digit of number) {
        const current = remainder * 10 + Number(digit);
        const q = Math.floor(current / 900);
        if (q || started) {
          quotient += String(q);
          started = true;
        }
        remainder = current % 900;
      }
      words.unshift(remainder);
      number = quotient || '0';
      if (number === '0') break;
    }
    out.push(...words);
  }
  return out;
}
