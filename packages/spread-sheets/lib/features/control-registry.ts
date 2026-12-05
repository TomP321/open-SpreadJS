/**
 * Two registries mirror the trial (probes core46p..core46r): `GC.Spread.Sheets.findControl`
 * resolves workbook hosts only (a FormulaTextBox placed on a child of a workbook host stays
 * invisible to it: trial `onControlHost: "undefined:null"`), while each control namespace
 * (`FormulaTextBox.findControl`, `FormulaPanel.findControl`, ...) keeps its own control map.
 */
export const workbooks = new WeakMap<HTMLElement, object | null>();

export const controls = new WeakMap<HTMLElement, object>();

export function hostElement(host: HTMLElement | string): HTMLElement { const element = typeof host === 'string' ? document.getElementById(host) : host; if (!element) throw new Error('Control host not found'); return element; }

/**
 * Looks up a registered DOM control by exact host element or element id.
 * FormulaTextBox, NameBox and StatusBar share this registry without type filtering;
 * an existing unregistered element returns undefined.
 * @throws If a string id does not resolve to an element.
 */
export function findControl<T>(host: HTMLElement | string): T | undefined { return controls.get(hostElement(host)) as T | undefined; }

/**
 * Finds a workbook by its exact registered host element or id, never by a descendant.
 * @returns The first registered workbook, null after destruction, or undefined for an unknown host.
 */
export function findSheetControl(host: HTMLElement | string): object | null | undefined {
  if (typeof host === 'string') {
    const element = typeof document === 'undefined' ? null : document.getElementById(host);
    if (!element) return undefined;
    host = element;
  }
  if (typeof host !== 'object' || host === null || !(host instanceof HTMLElement)) return undefined;
  return workbooks.has(host) ? (workbooks.get(host) ?? null) : undefined;
}

/** Registers a control instance for its host element (used by the namespace findControl lookups). */
export function registerControl(host: HTMLElement, control: object): void { controls.set(host, control); }

/** Registers a workbook for its host; the first registration wins (trial `twoWb: "first"`). */
export function registerWorkbookHost(host: HTMLElement, workbook: object): void {
  if (!workbooks.has(host)) workbooks.set(host, workbook);
}

/** Clears the workbook registration; the host then answers `null` (trial after-destroy value). */
export function unregisterWorkbookHost(host: HTMLElement): void { if (workbooks.has(host)) workbooks.set(host, null); }

/**
 * Removes a workbook-host registration entirely; the host answers `undefined` again
 * (unlike `unregisterWorkbookHost`'s after-destroy `null`). Used by add-on hosts that
 * register a wrapper element only while a workbook lives in it (TableSheetPanel field panel).
 */
export function clearWorkbookHost(host: HTMLElement): void { workbooks.delete(host); }

/** Removes the control registration (destroy()). */
export function unregisterControl(host: HTMLElement): void { controls.delete(host); }
