import type { DesignerApi as Designer } from '../../designer-api.ts';
import { currentStyle } from '../base.ts';
import { setNumberFormat } from './number-format.ts';
import { splitFormatSections, bumpDecimalsSection } from './decimal-code.ts';

export function adjustDecimals(d: Designer, delta: number): void {
  const style = currentStyle(d);
  const raw = style.formatter;
  // General is an unset formatter or the empty formatter object the Number gallery writes.
  const general =
    raw === undefined ||
    raw === null ||
    (typeof raw === 'object' && Object.keys(raw).length === 0);
  // Trial (TASK 75 probe + TASK 156 `general`): General Decrease writes the empty format,
  // General Increase writes `0.0` (one digit, then 0.00, …).
  if (general) {
    setNumberFormat(d, delta < 0 ? '' : '0.0');
    return;
  }
  const next = splitFormatSections(String(raw))
    .map((s) => bumpDecimalsSection(s, delta))
    .join(';');
  setNumberFormat(d, next);
}
