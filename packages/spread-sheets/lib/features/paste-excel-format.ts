/** `mso-number-format:"\$"\#,##0\.00` → `"$"#,##0.00` (backslash escapes are Excel's only noise). */
export function unescapeFormat(value: string): string {
  const text = value.trim();
  const quoted = /^"([^"]*)"$/.exec(text); // a whole-value quote is the CSS string delimiter, not part of the format
  return (quoted ? quoted[1] : text).replace(/\\(.)/g, '$1');
}

/**
 * TASK 156 item 6 (`.probe/t156/mso.mjs`, real-clipboard paste into the trial): Excel writes
 * some number formats by NAME into `mso-number-format`. The trial maps exactly this set to the
 * en-US patterns shown; every other name (`General`, `Number`, `Currency`, `Accounting`, `Date`,
 * `Long Date`) is stored VERBATIM as the formatter string — the trial shows that literal quirk
 * too, so we keep it instead of inventing our own mapping.
 */
export const MSO_NAMED_FORMATS: Record<string, string> = {
  'Medium Date': 'd-mmm-yy',
  'Short Date': 'm/d/yyyy',
  'Long Time': 'h:mm:ss AM/PM',
  'Medium Time': 'h:mm AM/PM',
  'Short Time': 'hh:mm',
  'Percent': '0.00%',
  'Fixed': '0.00',
  'Standard': '#,##0.00',
  'Scientific': '0.00E+00',
};
