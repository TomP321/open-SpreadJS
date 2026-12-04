import type { Workbook } from './contract-types.ts';
import { extendView, recordView } from './view-helpers.ts';

/* ----------------------------------------------------- workbook internals --- */

/** Workbook members the designer calls that the contract does not list yet. */
export interface WorkbookInternals {
  /** Run the core print pipeline for one (or the active) sheet index. */
  print?(sheetIndex?: number): void;
  /** Cell templates registered through the Create Cell Template dialog. */
  _cellTemplates?: Record<string, unknown>;
}

export function workbookInternals(workbook: Workbook): WorkbookInternals & Workbook {
  return extendView<WorkbookInternals, Workbook>(workbook);
}

/**
 * `workbook.options` as the designer reads/writes it: the contract interface lists the
 * documented flags only, while the trial keeps ribbon state in extra keys —
 * `highlightInvalidData` (Circle Invalid Data / Clear Invalid Circles; the key exists only
 * while the circles are shown, TASK 75 probe) and the workbook default `font` (the cleared
 * cell style materialises it).
 */
export function workbookOptionsRecord(workbook: Workbook): Record<string, unknown> {
  return recordView(workbook.options) as Record<string, unknown>;
}

/** The workbook default font string, when it carries one (cleared-style record, TASK 75). */
export function workbookDefaultFont(workbook: Workbook | undefined): string | undefined {
  const font = workbook === undefined ? undefined : workbookOptionsRecord(workbook).font;
  return typeof font === 'string' ? font : undefined;
}
