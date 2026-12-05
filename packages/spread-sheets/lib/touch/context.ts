import type { Workbook } from '../workbook.ts';
import { TouchToolStrip } from './strip.ts';

export interface TouchContext {
  /** Strips built for the workbook: the workbook's own strip is 0 (probe `touch5:standalone-sep`). */
  strips: number;
  /** Next `separator<N>` index; the workbook strip's separator is 0. */
  separators: number;
  /** Popup ordinal used in the `gc-popup-gc-dialog<N>` wrapper class (1-based). */
  popups: number;
}

const contexts = new WeakMap<Workbook, TouchContext>();
export let lastTouchContext: TouchContext | undefined;

/** @internal Per-workbook naming counters (trial probe `touch5:standalone-sep`). */
export function touchContextFor(workbook: Workbook): TouchContext {
  let context = contexts.get(workbook);
  if (!context) {
    context = { strips: 0, separators: 0, popups: 0 };
    contexts.set(workbook, context);
  }
  lastTouchContext = context;
  return context;
}

/** @internal Builds the workbook-level strip (`spread.touchToolStrip`, created with the host). */
export function createWorkbookTouchToolStrip(
  workbook: Workbook,
  host: HTMLElement,
): TouchToolStrip {
  const strip = new TouchToolStrip(workbook, host);
  // The workbook's own strip must keep the workbook as the naming context even
  // after standalone strips were built.
  lastTouchContext = touchContextFor(workbook);
  return strip;
}
