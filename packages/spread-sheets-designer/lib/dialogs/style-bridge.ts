/* Bridge between the Format Cells dialog's data record and the style objects the
 * TASK 65 dialogs own (a table-theme element, a cell state, a format rule).
 * The trial stacks its Format Cells dialog over the owning dialog; our host shows one
 * dialog at a time, so the owner registers a pending pick here, the Format Cells
 * dialog hands its record to the pick instead of the sheet, and the owner re-opens
 * itself with the merged draft. All conversions live here so every dialog writes the
 * same style shape the trial does (probed: `backColor`/`foreColor`/`fontStyle`/
 * `fontWeight`/`fontSize`/`fontFamily`/`font`/six `border*` records). */

import type { DialogData } from '../designer-api.ts';
import { recordView } from '../core-internals.ts';
import { formatDataForStyle } from './format-data-for-style.ts';
export { formatDataForStyle } from './format-data-for-style.ts';
export { resolveColor } from './resolve-format-color.ts';
export {
  styleFromFormatData,
  elementStyleFromRecord,
} from './style-from-format-data.ts';

/** One pending Format Cells edit owned by a dialog instead of the sheet. */
export type FormatStyleTarget = {
  /** Restricts the tab strip (the trial's table-element dialog offers Font/Border/Fill). */
  tabs?: string[];
  /** Where the edited style goes; `onCancel` lets the owner dialog come back. */
  onOk: (style: Record<string, unknown>) => void;
  onCancel?: () => void;
};

let pendingTarget: FormatStyleTarget | undefined;

/** Registers a pick and answers its initial dialog data (`base` = the sheet's record). */
export function beginFormatStylePick(
  target: FormatStyleTarget,
  base: DialogData,
  style?: Record<string, unknown>,
  tabs?: string[],
): DialogData {
  pendingTarget = target;
  const data = formatDataForStyle(base, style);
  if (tabs ?? target.tabs) recordView(data).formatTabs = tabs ?? target.tabs;
  return data;
}

/** Takes (and clears) the pending target; `undefined` means "format the sheet". */
export function takeFormatStyleTarget(): FormatStyleTarget | undefined {
  const target = pendingTarget;
  pendingTarget = undefined;
  return target;
}
