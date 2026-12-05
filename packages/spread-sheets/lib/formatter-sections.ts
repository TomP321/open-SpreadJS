import { dateToSerial } from './formatter-date-serial.ts';

export function splitSections(format: string): string[] {
  const result: string[] = [];
  let text = '',
    quoted = false,
    escaped = false;
  for (const char of format) {
    if (char === ';' && !quoted && !escaped) {
      result.push(text);
      text = '';
    } else text += char;
    if (char === '"' && !escaped) quoted = !quoted;
    escaped = char === '\\' && !escaped;
  }
  result.push(text);
  return result;
}

function matchesCondition(value: number, op: string, rhs: number): boolean {
  switch (op) {
    case '<':
      return value < rhs;
    case '>':
      return value > rhs;
    case '<=':
      return value <= rhs;
    case '>=':
      return value >= rhs;
    case '=':
      return value === rhs;
    case '<>':
      return value !== rhs;
    default:
      return false;
  }
}

export function sectionFor(format: string, value: unknown): string | null {
  const sections = splitSections(format);
  if (typeof value === 'string')
    return sections[3] ?? (sections.length === 1 ? sections[0] : '@');
  const num = value instanceof Date ? dateToSerial(value) : Number(value);
  if (sections.slice(0, 2).some((s) => /\[(?:[<>]=?|=|<>)/.test(s))) {
    for (const section of sections.slice(0, 3)) {
      const condition = section.match(/\[(<=|>=|<>|<|>|=)(-?[\d.]+)\]/);
      if (
        !condition ||
        matchesCondition(num, condition[1], Number(condition[2]))
      )
        return section;
    }
    /* TASK 155 item 5 (probe `.probe/t155/so4.json` `condition_sections`): when NO conditional
     * section matches, a one-section code still applies its only section (`6` with `[=5]"five"`
     * -> "five", `-1234.5` with `[>1000]-#,##0.00` -> "--1,234.50"), while a multi-section code
     * answers with the value the General way (`5` with `[>1000]0;[<0]0` -> "5", `5` with
     * `[>1000]"A";[<0]"B"` -> "5"). */
    return sections.length === 1 ? sections[0] : null;
  }
  if (num < 0) return sections[Math.min(1, sections.length - 1)];
  return sections[num === 0 && sections.length > 2 ? 2 : 0];
}
export const colors =
  /\[(Black|Blue|Cyan|Green|Magenta|Red|White|Yellow|Color\d+)\]/i;
