import type { Workbook } from '../workbook.ts';
import { workbookState } from './state.ts';

export function loadExternalReference(
  this: Workbook,
  linkInfo: string | Record<string, unknown>,
  data?: object,
  filePath?: string,
  isMergeUpdate?: boolean,
): void {
  const state = workbookState(this);
  const changed = new Set<string>();
  if (typeof linkInfo === 'string') {
    if (
      state.externalRefs.update(
        linkInfo,
        data,
        filePath,
        Boolean(isMergeUpdate),
      )
    )
      changed.add(linkInfo);
  } else {
    for (const [name, payload] of Object.entries(linkInfo ?? {}))
      if (
        state.externalRefs.update(
          name,
          payload,
          undefined,
          Boolean(isMergeUpdate),
        )
      )
        changed.add(name);
  }
  for (const name of changed) state.calc?.externalValuesChanged?.(name);
  // The trial recalculates the formulas that read a referenced workbook as soon
  // as new values for it are loaded - no explicit `calculate()` is needed.
  if (changed.size && !this._isCalcSuspended()) {
    let batching = false;
    for (const sheet of this.sheets)
      if (sheet.batch.calc) {
        batching = true;
        break;
      }
    if (!batching) state.calc?.recalculate(undefined, false);
  }
}
