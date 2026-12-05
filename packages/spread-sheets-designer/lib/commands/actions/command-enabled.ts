import type { DesignerApi as Designer } from '../../designer-api.ts';
import { chartCommandsEnabled } from '../insert.ts';
import { pivotCommandEnabled } from '../../pivot-designer.ts';
import { contextualCommandEnabled } from '../../contextual-actions.ts';
import { internals, printInfoOf } from '../../core-internals.ts';
import { activeSheet, topCell } from '../base.ts';

/** Paste modes the trial shows but never enables (see commandEnabled below). */
const PERMANENTLY_DISABLED_PASTE = new Set([
  'pasteFormulaAndNumberFormat',
  'pasteKeepSourceFormatting',
  'pasteNoBorders',
  'pasteColumnWidth',
  'pasteTranspose',
  'pasteValueAndNumberFormat',
  'pasteValueAndSourceFormat',
  'pasteLink',
  'pasteLinkedPicture',
]);

export function commandEnabled(d: Designer, name: string): boolean {
  const wb = d.getWorkbook();
  // PivotTable commands carry their own enablement (TASK 47).
  const pivotEnabled = pivotCommandEnabled(d, name);
  if (pivotEnabled !== undefined) return pivotEnabled;
  // Contextual-tab commands are enabled while their object is selected (TASK 74).
  const contextualEnabled = contextualCommandEnabled(d, name);
  if (contextualEnabled !== undefined) return contextualEnabled;
  // TASK 60 item 2 (measured on the trial): the main "Charts" launcher and the seven
  // chart-preview split buttons share one enable rule — the charts feature must be loaded
  // (`?plugins=none` on the trial greys all eight out) and the selection must be usable as a
  // chart source: any multi-cell range (even a fully empty block) or a single cell that holds
  // a value. A single empty cell greys all eight of them out.
  if (name === 'insertChart' || /ChartPreview$/.test(name))
    return chartCommandsEnabled(d);
  if (name === 'undo') return wb.undoManager().canUndo();
  if (name === 'redo') return wb.undoManager().canRedo();
  if (
    name === 'deleteSheet' ||
    name === 'deleteSheetRows' ||
    name === 'deleteSheetColumns'
  )
    return true;
  const pageLayoutSheet = activeSheet(d);
  if (name === 'clearPrintArea')
    return Number(printInfoOf(pageLayoutSheet).rowStart()) >= 0;
  // Task 55 pair check: the trial greys the gallery's "Paste Special..." row only while the
  // clipboard is empty (verified live: aria-disabled=true with no copy, clean class with one).
  if (name === 'openPasteSpecialDialog')
    return internals(activeSheet(d))._clipboardMode() !== 'none';
  if (name === 'insertPageBreak') {
    const p = topCell(pageLayoutSheet);
    return Math.max(0, p.row) > 0 || Math.max(0, p.col) > 0;
  }
  /* TASK 160 (live probe both sides, fresh sheet no breaks): the trial keeps Remove Page
   * Break and Reset All Page Breaks ALWAYS enabled (running them without breaks is a no-op);
   * only Insert Page Break is gated (at the origin). Our old break-count gating was removed. */
  if (name === 'removePageBreak' || name === 'resetAllPageBreaks') return true;
  // The trial keeps "Unmerge Cells" always enabled (it is a no-op without spans),
  // so we do not grey it out.
  // Task 55 pair check (official/menu-Home__ribbon.pasteAll.png): the trial renders these
  // nine paste modes permanently greyed (they are not implemented by the product); only
  // All / Formulas / Formulas&Formatting / Values / Values&Formatting / Formatting toggle
  // with the clipboard.
  if (PERMANENTLY_DISABLED_PASTE.has(name)) return false;
  if (name === 'reapplyFilter') {
    // The contract getter returns an untyped filter; only its range is needed here.
    const filter: { range?: unknown } | undefined = activeSheet(d).rowFilter();
    return !!(filter && filter.range);
  }
  // The trial enables Circle Invalid Data / Clear Invalid Circles unconditionally
  // (they act on the whole sheet's validator circles, not the selection) — TASK 55 pair check.
  return true;
}
