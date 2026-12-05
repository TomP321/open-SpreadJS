import type { FindSearchOptions as SearchOptions } from '../designer-api.ts';
import type { Worksheet } from '../core-internals.ts';
import { internals } from '../core-internals.ts';

/** The searchable string of one cell for the dialog's `Look in:` target (TASK 146). */
export function targetText(
  data: SearchOptions,
  sheet: Worksheet,
  row: number,
  col: number,
): string | null {
  switch (data.lookIn) {
    case 'values':
      return sheet.getText(row, col) ?? null;
    case 'comments': {
      const comment = sheet.comments?.get?.(row, col);
      return comment ? String(comment.text?.() ?? '') : null;
    }
    case 'threadedComments': {
      // Content blocks form a union; this view preserves the field-based lookup across all variants.
      const thread = sheet.threadedComments?.get?.(row, col) as
        | {
            all?(): {
              message?: { value?: string; text?: string; href?: string }[];
            }[];
          }
        | undefined;
      if (!thread) return null;
      return (thread.all?.() ?? [])
        .map((reply) =>
          (reply.message ?? [])
            .map((block) =>
              String(block.value ?? block.text ?? block.href ?? ''),
            )
            .join(''),
        )
        .join('\n');
    }
    case 'cellTags':
      return null;
    default:
      return sheet.getFormula(row, col) ?? sheet.getText(row, col);
  }
}

/** Write a replaced match back to the target the `Look in:` mode searched (TASK 146). */
export function writeTarget(
  data: SearchOptions,
  sheet: Worksheet,
  row: number,
  col: number,
  re: RegExp,
  next: string,
  replacement: string,
): void {
  if (data.lookIn === 'comments') {
    const comment = sheet.comments?.get?.(row, col);
    comment?.text?.(next);
    return;
  }
  if (data.lookIn === 'threadedComments') {
    // Content blocks form a union; this view preserves field-based writes without changing the kind.
    const thread = sheet.threadedComments?.get?.(row, col) as
      | { all?(): { message?: { value?: string; text?: string }[] }[] }
      | undefined;
    for (const reply of thread?.all?.() ?? []) {
      for (const block of reply.message ?? []) {
        if (block.value != null)
          block.value = String(block.value).replace(re, replacement);
        else if (block.text != null)
          block.text = String(block.text).replace(re, replacement);
      }
    }
    return;
  }
  const formula =
    data.lookIn === 'formulas' ? sheet.getFormula?.(row, col) : null;
  if (formula != null && String(formula).startsWith('=')) {
    sheet.setFormula(row, col, next);
    return;
  }
  /* TASK 149 (ex/replace replace-empty-with-ok, official): replacing the whole value with an
   * EMPTY "Replace with" CLEARS the cell — the trial's JSON drops it entirely (getValue → null),
   * it does not store the empty string. */
  sheet.setValue(row, col, next === '' ? null : next);
  /* TASK 146 battery (replace/ok + replace/cancel, official probe): the trial's Replace writes the
   * cell's value like a UI edit commit — the cell record gains the auto-format marker style
   * `{"autoFormatter":{},"fontForColumnWidth":null,"name":null}` (an empty marker for plain text).
   * A CLEARED cell carries no such record (ex/replace-empty-with-ok: the JSON drops it entirely). */
  if (next !== '')
    internals(sheet)._setStyleProperty(row, col, 'autoFormatter', {});
}
