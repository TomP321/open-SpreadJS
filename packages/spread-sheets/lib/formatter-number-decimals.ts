import type { Tok } from './formatter-number-tokens.ts';

export function rewriteDecimalSection(
  section: string,
  toks: Tok[],
  dot: number,
  firstDig: number,
  lastDig: number,
  scaleRun: number,
  scaledAbs: number,
  stripScale: () => string,
  manualRender: (intReq: number, grouped: boolean, decLen: number) => string,
  asLiteral: (text: string) => string,
  lits: (from: number, to: number) => string,
): string {
  // --- Section with a decimal point ---
  const decDigits = toks.slice(dot + 1).filter((t) => t.k === 'dig');
  if (decDigits.length === 0) {
    // comma only in the integer part: SSF handles it (scaled natively when the commas trail the section)
    if (scaleRun > 0 && toks.length > lastDig + 1 + scaleRun)
      return stripScale();
    return section;
  }
  const S = decDigits.length;
  const R = decDigits.filter((t) => t.d === '0').length;
  const frac = scaledAbs.toFixed(Math.min(S, 20)).split('.')[1] ?? '';
  const sig = frac.replace(/0+$/, '').length;
  const L = Math.min(S, sig + R);
  const dotTok = toks[dot];
  // Is the integer grouping canonical for SSF (exactly three placeholders after each comma)?
  const intToks = toks.slice(0, dot);
  const intCommas = intToks.filter((t) => t.k === 'comma');
  let groupsValid = intCommas.length === 0;
  if (intCommas.length) {
    let run = 0;
    let seen = false;
    groupsValid = true;
    for (const t of intToks) {
      if (t.k === 'dig') run++;
      else if (t.k === 'comma') {
        if (seen && run !== 3) groupsValid = false;
        seen = true;
        run = 0;
      }
    }
    if (seen && run !== 3) groupsValid = false;
  }
  const commaInDec = toks.slice(dot + 1).some((t) => t.k === 'comma');
  const decCanonical = !commaInDec && (R === S || L !== S); // '#' decimals are fine for SSF as written
  if (groupsValid && decCanonical) {
    // TASK 155 item 5: keep SSF's own scaling when the section ends with the scale commas; strip
    // them (and pre-scale) when a literal follows — SSF does not scale `#,##0.00,"K"`.
    if (scaleRun > 0 && toks.length > lastDig + 1 + scaleRun)
      return stripScale();
    return section;
  }
  if (groupsValid) {
    // only the decimal run needs the official rewrite
    const tailLits = toks
      .slice(dot + 1)
      .filter((t) => t.k === 'lit')
      .map((t) => t.s)
      .join('');
    return stripScale().slice(0, dotTok.at + 1) + '0'.repeat(L) + tailLits;
  }
  // Broken integer grouping: render the whole number manually, keep surrounding literals.
  const req = intToks.filter((t) => t.k === 'dig' && t.d === '0').length;
  return asLiteral(
    lits(0, firstDig) +
      manualRender(req, true, L) +
      lits(lastDig + 1, toks.length),
  );
}
