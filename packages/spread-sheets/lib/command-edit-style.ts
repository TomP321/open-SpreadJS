import { Style } from './primitives.ts';
import { autoFormatOfText } from './auto-format.ts';
import type { Worksheet } from './worksheet.ts';

/**
 * TASK 112 (measured on the trial): re-committing the SAME content through the UI editor is a
 * no-op that creates no undo record — the trial's editor checks the committed text before it
 * dispatches `editCell` (`interaction.endEdit`); the command level records even an identical
 * re-commit (TASK 139, battery `g1.editCell_sameValue`). `newValue` starting with `=` is a formula
 * (stored without the sign); values are Date-aware (same instant equals). `before` is the snapshot
 * `{ value, formula }`.
 */
/**
 * TASK 138 (`e-type-*-commit`, Windows): the trial's edit commit is a TWO-part transaction — the
 * value plus the cell's automatic-format marker (see `autoFormatOfText`) — which is why the commit
 * fires a second `CellChanged` right after the recalculation, why `toJSON()` shows a
 * `style.autoFormatter` on the edited cell, and why `undo` answers with `CellChanged` (the style)
 * BEFORE `CellChanged` + `ValueChanged` (the value). Only the value the parser recognised as a
 * date/percent/currency/grouped/scientific form carries a `formatCached` pattern.
 * TASK 139 (batteries `g1.editCell_number`/`g1.editCell_value`/`ui.type_enter`): the marker exists
 * only when the commit handed the trial TEXT — the hosted UI editor always does (a typed number
 * gets an empty `autoFormatter` as well), a command-level commit of a non-text value leaves the
 * cell style-free.
 */
function editAutoFormatterPayload(
  text: unknown,
  value: unknown,
): Record<string, unknown> | undefined {
  let source: string | undefined;
  if (typeof text === 'string') source = text;
  else if (typeof value === 'string') source = value;
  if (source === undefined) return undefined;
  const cache = autoFormatOfText(source, value);
  return cache ? { formatCached: cache } : {};
}

/** The cell's OWN style record (not the inherited cascade), cloned so the entry survives the write. */
export function captureEditStyle(
  sheet: Worksheet,
  row: number,
  col: number,
): Style | string | undefined {
  const record = sheet._getCellStyleRecord(row, col);
  if (record === undefined || typeof record === 'string') return record;
  return typeof record.clone === 'function'
    ? record.clone()
    : Object.assign(new Style(), record);
}

/**
 * TASK 138: the second half of the commit — the automatic-format marker written as its own style
 * change (the trial's second `CellChanged`). The trial keeps it in its Style's private
 * `_autoFormatter` slot (measured own keys `_id`, `_autoFormatter`) and serializes it as the
 * `autoFormatter` member. Returns `false` when the trial writes no marker at all (TASK 139).
 */
export function writeAutoFormatter(
  sheet: Worksheet,
  row: number,
  col: number,
  text: unknown,
  value: unknown,
): boolean {
  const payload = editAutoFormatterPayload(text, value);
  if (payload === undefined) return false;
  const previous = sheet._getCellStyleRecord(row, col);
  if (typeof previous === 'string') return false; // named-style reference: left untouched (not measured on the trial)
  let nextStyle: Style;
  if (!previous) nextStyle = new Style();
  else if (typeof previous.clone === 'function') nextStyle = previous.clone();
  else nextStyle = Object.assign(new Style(), previous);
  // The internal automatic formatter slot is absent from the public Style type.
  const next = nextStyle as Style & Record<string, unknown>;
  next._autoFormatter = payload;
  sheet.setStyle(row, col, next);
  return true;
}

/** TASK 138/139 (`e-undo`, `g1.editCell_value` `u1`): roll the style record back to exactly what the cell had before the edit. */
export function restoreEditStyle(
  sheet: Worksheet,
  row: number,
  col: number,
  style: Style | string | undefined,
): void {
  if (typeof style === 'string') sheet._setCellStyleRecord(row, col, style);
  else if (style === undefined) sheet.setStyle(row, col, null);
  else sheet.setStyle(row, col, style);
}
