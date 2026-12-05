/* TASK 156 (`.probe/t156/decimals-before.json`): Increase/Decrease Decimals follow the trial
 * exactly: every click adds or REMOVES ONE digit (`0%` -> `0.0%` -> `0.00%`, `0.00%` -> `0.0%`
 * -> `0%`), and dropping the last one removes the dot too. A section without a decimal part
 * gets `.0` inserted after its LAST plain digit placeholder, so suffixes (`%`, `_`, ` "pcs"`)
 * stay in place; the accounting padding `??` behaves the same way (`??` -> `???`). General
 * increases to `0.0`; sections without a usable placeholder (dates, `@`, `_(@_)`, fractions
 * with `/`) are left alone, and every section shifts together (the trial shifted all three
 * numeric sections of the accounting format at once).
 * The old code appended `.0` after the whole section — `0%` became the broken `0%.0` (rendered
 * as the text "25.60") — and multi-section formats (accounting) were collapsed to one section. */

/** Split a format code on the section separator `;` outside of quotes, brackets and escapes. */
export function splitFormatSections(format: string): string[] {
  const sections: string[] = [];
  let current = '';
  for (let i = 0; i < format.length; i++) {
    const ch = format[i];
    if (ch === '"' || ch === '[') {
      const end = format.indexOf(ch === '"' ? '"' : ']', i + 1);
      if (end === -1) {
        current += format.slice(i);
        break;
      }
      current += format.slice(i, end + 1);
      i = end;
      continue;
    }
    if (ch === '\\') {
      current += format.slice(i, i + 2);
      i++;
      continue;
    }
    if (ch === ';') {
      sections.push(current);
      current = '';
      continue;
    }
    current += ch;
  }
  sections.push(current);
  return sections;
}

/** The format-code characters of one section (quotes, bracket blocks and escape pairs skipped). */
function codeChars(section: string): { index: number; ch: string }[] {
  const out: { index: number; ch: string }[] = [];
  for (let i = 0; i < section.length; i++) {
    const ch = section[i];
    if (ch === '"' || ch === '[') {
      const end = section.indexOf(ch === '"' ? '"' : ']', i + 1);
      if (end === -1) break;
      i = end;
      continue;
    }
    if (ch === '\\') {
      i++;
      continue;
    }
    out.push({ index: i, ch });
  }
  return out;
}

/** Shift the decimal part of one section by one digit: add/remove a digit in the `.00` group,
 *  add/remove one `?` in a padding group (accounting), or insert `.0` after the last plain
 *  digit placeholder when the section has neither. */
export function bumpDecimalsSection(section: string, delta: number): string {
  const code = codeChars(section);
  // Fraction sections (`# ?/?`, `# ??/??`): the trial leaves them alone (probe `fraction`).
  if (code.some((t) => t.ch === '/')) return section;
  const isDigit = (ch: string): boolean => ch === '0' || ch === '#';
  const isPad = (ch: string): boolean => ch === '?';
  let dot = -1;
  let dotK = -1;
  let end = -1; // exclusive index into `code` of the decimal digits
  for (let k = 0; k < code.length; k++) {
    if (code[k].ch !== '.') continue;
    let j = k + 1;
    while (j < code.length && isDigit(code[j].ch)) j++;
    if (j === k + 1) continue;
    dot = code[k].index;
    dotK = k;
    end = j;
    break;
  }
  if (dot >= 0) {
    const stop = code[end - 1].index + 1;
    const digits = end - dotK - 1;
    if (delta > 0) return section.slice(0, stop) + '0' + section.slice(stop);
    if (digits > 1)
      return (
        section.slice(0, dot + 1) + '0'.repeat(digits - 1) + section.slice(stop)
      );
    return section.slice(0, dot) + section.slice(stop);
  }
  // No decimal part: the trial steps the trailing `?` padding (accounting `"-"??_` -> `"-"???_`),
  // a section with only plain digits gains `.0` after its last placeholder, anything else is a no-op.
  let runStart = -1;
  let runEnd = -1; // exclusive index into `code`
  for (let k = code.length - 1; k >= 0; k--) {
    if (isPad(code[k].ch)) {
      if (runEnd < 0) runEnd = k + 1;
      runStart = k;
    } else if (runEnd >= 0) break;
  }
  if (runStart >= 0) {
    const stop = code[runEnd - 1].index + 1;
    if (delta > 0) return section.slice(0, stop) + '?' + section.slice(stop);
    if (runEnd - runStart > 1)
      return section.slice(0, code[runEnd - 1].index) + section.slice(stop);
    return section;
  }
  if (delta < 0) return section;
  const placeholders = code.filter((t) => isDigit(t.ch));
  const last = placeholders[placeholders.length - 1];
  if (!last) return section;
  return (
    section.slice(0, last.index + 1) + '.0' + section.slice(last.index + 1)
  );
}
