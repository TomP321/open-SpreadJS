import { fractionParts } from './formatter-fraction-parts.ts';

/**
/**
 * The trial's `?`-fraction candidate search (TASK 155 item 5, probes `.probe/t155/{e,f,g,h,i,j,k,l}-trial.json`):
 * among the denominators the `?` slots allow (`den <= 10^denDigits - 1`, or the fixed denominator of
 * `# ?/8`) the closest `num/den` to `target` wins (`num = round(target * den)`); an exact match stops
 * the scan, so 0.2 renders 1/5 rather than 2/10, and ties fall back to the SMALLEST denominator
 * (`?/?` on 0.99999 -> 1/1). A one-`?` denominator field limits the scan to 9: 0.1 -> 1/9,
 * 0.0625 -> 1/9, 0.7 -> 5/7 (the SSF engine's own search answers 2/3 — measured on the trial).
 */
export function fractionCandidate(
  target: number,
  denLimit: number,
): { num: number; den: number } {
  let bestNum = 0,
    bestDen = 1,
    bestErr = Math.abs(target);
  for (let den = 1; den <= denLimit; den++) {
    const num = Math.round(target * den);
    const err = Math.abs(target - num / den);
    if (err < bestErr - 1e-15) {
      bestNum = num;
      bestDen = den;
      bestErr = err;
      if (err <= 1e-15) break;
    }
  }
  return { num: bestNum, den: bestDen };
}

/**
 * TASK 155 item 5 (probes `.probe/t155/{e,f,g,h,i,j,k,l,m}-trial.json`, trial `fractions`/
 * `fractions2`/`fraction_matrix`/`frac_probe`/`frac_tiny`/`frac_bounds`/`frac_cut`/`frac_pad`):
 * render a `?`-fraction section the way the trial does. The two families differ:
 *  - an INTEGER CELL exists (`# ?/?`, `0 ?/?`, `## ?/?`, `?? ?/?`, `# ??/??`, `# ?/??`, `# ?/8`):
 *    the value renders as `int` + `num/den`; the numerator field is padded LEFT and the
 *    denominator field RIGHT to their `?` slots (`# ??/??` 1.5 -> "1  1/2 "), the integer cell and
 *    its separating space are DROPPED when the integer part is zero (`# ?/?` 0.333333 -> "1/3",
 *    SSF pads " 1/3"), except in a `?` integer group whose slots stay blank (`?? ?/?` 0.333333 ->
 *    "   1/3"). A candidate that vanishes (`num = 0`: `# ?/?` 0.03) or reaches the whole unit
 *    (`# ?/?` 0.99999, 1.03) renders the integer — `0` when there is none — followed by blank
 *    fields with the slash blanked too (`"1    "`, `"0    "`).
 *  - NO integer cell (`?/?`, `??/??`): the whole value rides in the merged numerator field
 *    (`?/?` 1.5 -> "3/2", 12.5 -> "25/2", `??/??` 1.03 -> "69/67", 1.01 -> "100/99"), padded
 *    left/right as above (`??/??` 0.5 -> " 1/2 "), and the sign of a value below one is DROPPED
 *    (`??/??` -0.6875 -> "11/16"); for a negative value with an integer part the trial merges
 *    `int*den - num` (`?/?` -2.5 -> "-3/2", -1.5 -> "-1/2", `??/??` -3.25 -> "-11/4 ").
 * `showSign` is false when the value was routed to a dedicated negative section
 * (`# ?/?;[Red]# ?/?` -0.333333 -> "1/3"). Returns null for sections this does not cover.
 */
export function fractionText(
  section: string,
  value: number,
  showSign = true,
): string | null {
  const part = fractionParts(
    section.replace(
      /\[(?:Black|Blue|Cyan|Green|Magenta|Red|White|Yellow|Color\d+)\]/gi,
      '',
    ),
  );
  if (!part) return null;
  const { groups, placeholder, numDigits, denDigits, fixedDen, tail } = part;
  const slotLess = groups.length === 0;
  const denLimit = fixedDen > 0 ? fixedDen : Math.pow(10, denDigits) - 1;
  const abs = Math.abs(value);
  const mag = Math.abs(Math.trunc(value));
  const sign = value < 0 && showSign ? '-' : '';
  const frac = abs - mag;
  /* A fixed denominator (`# ?/4`, `# ?/8`) is never reduced: the numerator is simply the fraction
   * rounded to that denominator, and it may round over the whole unit (`# ?/4` on 1.99). */
  const cand =
    fixedDen > 0
      ? { num: Math.round(frac * fixedDen), den: fixedDen }
      : fractionCandidate(frac, denLimit);
  let num = cand.num;
  let den = cand.den;

  if (slotLess) {
    if (num >= den) {
      num = mag > 0 ? mag * den + num : 1;
      den = 1;
    } else if (mag > 0) num = Math.abs(mag * den + (sign ? -num : num));
    if (num === 0) return '0';
    const out = `${String(num).padStart(numDigits, ' ')}/${String(den).padEnd(denDigits, ' ')}`;
    return `${mag > 0 ? sign : ''}${out}${tail}`;
  }

  let intVal = mag;
  if (num >= den) {
    intVal = mag + 1;
    num = 0;
  }
  let intText = '0';
  if (intVal > 0)
    intText = String(intVal).padStart(placeholder ? groups[0] : 1, ' ');
  if (num === 0)
    return `${sign}${intText} ${' '.repeat(numDigits)} ${' '.repeat(denDigits)}${tail}`;
  const fraction = `${String(num).padStart(numDigits, ' ')}/${String(den).padEnd(denDigits, ' ')}`;
  if (intVal === 0)
    return `${placeholder ? ' '.repeat(groups[0]) + ' ' : ''}${sign}${fraction}${tail}`;
  return `${sign}${intText} ${fraction}${tail}`;
}
