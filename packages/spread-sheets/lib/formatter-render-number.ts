import * as SSF from 'ssf';
import { splitSections } from './formatter-sections.ts';
import {
  sectionScaleDivisor,
  sectionKeepsNativeScale,
} from './formatter-scale.ts';
import { fractionText } from './formatter-fraction.ts';
import { officialNumberSection } from './formatter-number-section.ts';
import { looseNumberText } from './formatter-loose-number.ts';

export function renderNumberSection(
  format: string,
  section: string,
  raw: number,
): string {
  let text: string;
  const sections = splitSections(format);
  const conditional = sections
    .slice(0, 2)
    .some((s) => /\[(?:[<>]=?|=|<>)/.test(s));
  /* TASK 155 item 5 (probes `.probe/t155/d-trial.json`/`f-trial.json`, trial `formats2`/
   * `scaling_rewrite`): a bare comma touching the section's last placeholder scales the
   * value down (`#,##0,"K"` 1234 -> "1K", `#,##0.0,"K"` 1234567 -> "1,234.6K", `#,"K"` ->
   * "1K", `#,##0,,,"M"` 12345678901234 -> "12,346M"). `officialNumberSection` hands SSF the
   * scale-stripped canonical section; the rewrite branches render the SCALED value. */
  const divisor = sectionScaleDivisor(section);
  /* TASK 155 item 5 (trial `formats`: `[Red]-#,##0.00` -> "--1,234.50" on -1234.5,
   * "-1,234.50" on +1234.5): a literal minus at the head of a section is TEXT, not the sign
   * marker — the trial shows it for BOTH signs and adds the value's own sign; SSF does
   * exactly that when it receives the signed value. */
  const headDash =
    /^\s*(?:\[[^\]]*\]\s*)*-/.test(section) && /[#0]/.test(section);
  /* TASK 155 item 5 (probes `.probe/t155/{e,f,g,h,i,j,k,l}-trial.json`, trial `fractions`/
   * `fractions2`/`fraction_matrix`/`frac_probe`/`frac_tiny`/`frac_bounds`/`frac_cut`/
   * `frac_pad`): the `?/?` fraction family follows the trial's own rendering — candidate
   * search, field padding, integer-cell and sign rules all live in `fractionText`. A
   * fraction section carries no scale commas, so this branch is divisor-free. */
  /* TASK 155 item 5: the sign rule of a fraction section — a dedicated negative section
   * (`# ?/?;[Red]# ?/?`) carries the magnitude only (-0.333333 -> "1/3"), while a
   * one-section or conditional code keeps the minus. A slotless form (`?/?`, `??/??`) drops
   * the minus whenever the value has no integer part (`??/??` -0.5 -> " 1/2 ") — that rule
   * lives inside `fractionText`, which is why the generic sign prefill below is skipped
   * for a fraction render. */
  const negativeSection = sections.length >= 2 && raw < 0 && !conditional;
  const fractionRender = fractionText(section, raw, !negativeSection);
  const numericFormat = officialNumberSection(
    section.replace(/\[(?:<=|>=|<>|<|>|=)-?[\d.]+\]/g, ''),
    Math.abs(raw),
  );
  // SSF's own scaling only applies when the section code still ENDS with the scale commas;
  // every rewritten form receives the pre-scaled value.
  const engineValue =
    divisor === 1 || sectionKeepsNativeScale(numericFormat)
      ? raw
      : raw / divisor;
  try {
    text =
      fractionRender !== null
        ? fractionRender
        : SSF.format(numericFormat, Math.abs(engineValue));
  } catch {
    // TASK 116: group placeholders SSF rejects are rendered with the trial's rule.
    const loose = looseNumberText(numericFormat, engineValue);
    if (loose === null)
      throw new Error(`unsupported format |${numericFormat}|`);
    text = loose;
  }
  /* TASK 155 item 5 (probe `.probe/t155/so4.json` `condition_sections`): the sign is a
   * SEPARATE write — the engine always receives the magnitude (that is how the trial rounds
   * `-1234.5` with `0` to "1235"), and the minus is prefixed here, in front of whatever the
   * section's own literal dash printed: `-5` with `[Red]-0` -> "--5", `-1234.5` with
   * `[>1000]0;[Red]-0` (the unconditional else slot of a conditional code) -> "--1235".
   * A section the code picked as its NEGATIVE slot carries the sign itself: `-1234.5` with
   * `#,##0.00;[Red]-#,##0.00` -> "-1,234.50" (TASK 116), `-5` with `[>1000]0;[<0]0` -> "5". */
  const sectionIndex = sections.indexOf(section);
  const selectedConditional = /\[(?:<=|>=|<>|<|>|=)-?[\d.]+\]/.test(section);
  const negativeSlot =
    raw < 0 && sectionIndex === 1 && (selectedConditional || !conditional);
  if (
    fractionRender === null &&
    engineValue < 0 &&
    !negativeSlot &&
    (headDash || !/^-/.test(text))
  )
    text = '-' + text;
  const exponent = section.match(/[eE][+-](0+)/)?.[1].length;
  if (exponent)
    text = text.replace(
      /([eE][+-]?)(\d+)/,
      (_match, prefix: string, digits: string) =>
        prefix + digits.padStart(exponent, '0'),
    );
  return text;
}
