export function pasteMode(mode: string) {
  // What each of the context-menu Paste Options modes and the Paste Special dialog writes.
  // Measured on the trial: "Paste Formula" leaves cells without a formula untouched,
  // "Values & Formatting" writes both.
  const withFormat = [
    'all',
    'pasteAll',
    'transpose',
    'formatting',
    'values-format',
    'values-sourceformat',
    'formulas-format',
    'source-theme',
    'no-borders',
    'column-widths',
  ].includes(mode);
  const numberFormatOnly =
    mode === 'values-numberformat' || mode === 'formulas-numberformat';
  /* TASK 75 r5 probe: "Keep Source Formatting", "No Borders" and "Keep Source Column Widths" paste
   * the whole block (values, formulas, styles) — only their style handling differs. */
  const wantValue = [
    'all',
    'pasteAll',
    'transpose',
    'values',
    'values-format',
    'values-sourceformat',
    'values-numberformat',
    'source-theme',
    'no-borders',
    'column-widths',
  ].includes(mode);
  const wantFormula = [
    'all',
    'pasteAll',
    'transpose',
    'formulas',
    'formulas-format',
    'formulas-numberformat',
    'source-theme',
    'no-borders',
    'column-widths',
  ].includes(mode);
  const wantComments = mode === 'comments';
  const wantValidation = mode === 'validation';
  const wantWidths = mode === 'column-widths';
  const linkMode = mode === 'links';
  return {
    withFormat,
    numberFormatOnly,
    wantValue,
    wantFormula,
    wantComments,
    wantValidation,
    wantWidths,
    linkMode,
  };
}
