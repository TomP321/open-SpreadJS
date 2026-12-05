/** TASK 155 item 5: the run of bare scale commas directly touching the last placeholder
 *  (`#,##0,"K"` -> 1, `#,##0,,,"M"` -> 3, `#,##0,"K,"` -> 1: the quoted comma is a literal). */
export function scaleCommasAfter(
  lastDig: number,
  toks: { k: string }[],
): number {
  let run = 0;
  for (let i = lastDig + 1; i < toks.length; i++)
    if (toks[i].k === 'comma') run++;
    else break;
  return run;
}
/**
 * The K/M scale divisor of a numeric section (TASK 155 item 5): 1000 per bare comma that directly
 * follows the last digit placeholder (`#,##0,"K"` -> 1000, `#,##0,,,"M"` -> 1e9, `#,##0,"K,"` ->
 * 1000). Quoted text, `[...]` tags, `\x` escapes and `_.` spacing runs are single literal tokens;
 * percent and exponent sections are never scaled.
 */
export function sectionScaleDivisor(section: string): number {
  if (
    /%|[eE][+-]/.test(
      section.replace(/"[^"]*"|\\.|\[[^\]]*\]|_.|\*[^\s]?/g, ''),
    )
  )
    return 1;
  const last = lastDigitAt(section);
  if (last < 0) return 1;
  let run = 0;
  for (let i = last; i < section.length;) {
    if (section[i] !== ',') break;
    run++;
    i++;
  }
  return Math.pow(1000, run);
}
/** True when the section's scale commas run to the END of the code (SSF scales those itself). */
export function sectionKeepsNativeScale(section: string): boolean {
  const last = lastDigitAt(section);
  return last >= 0 && /^,+$/.test(section.slice(last));
}
/** Index just past the last `#`/`0` placeholder of the section (quote/bracket/escape aware). */
function lastDigitAt(section: string): number {
  let last = -1;
  for (let i = 0; i < section.length; i++) {
    const ch = section[i];
    if (ch === '#') {
      last = i + 1;
      continue;
    }
    if (ch === '0') {
      last = i + 1;
      continue;
    }
    if (ch === '"') {
      let k = i + 1;
      while (k < section.length) {
        if (section[k] === '"' && section[k + 1] === '"') {
          k += 2;
          continue;
        }
        if (section[k] === '"') break;
        k++;
      }
      i = k;
      continue;
    }
    if (ch === '\\') {
      i++;
      continue;
    }
    if (ch === '[') {
      const end = section.indexOf(']', i);
      i = end < 0 ? section.length : end;
      continue;
    }
    if (ch === '_') {
      i++;
      continue;
    }
  }
  return last;
}
