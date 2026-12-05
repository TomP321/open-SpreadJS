import { unregisterWorkbookHost } from '../features/controls.ts';
import { detachHostMarkers } from '../features/host-markers.ts';
import type { Workbook } from '../workbook.ts';
import { workbookState } from './state.ts';

export function destroyWorkbook(this: Workbook): void {
  const state = workbookState(this);
  if (state.destroyed) return;
  state.destroyed = true;
  this.touchToolStrip?._detach();
  this.touchToolStrip = undefined;
  state.renderer?.destroy();
  state.renderer = undefined;
  if (state.addedHostClass) state.host?.classList.remove('sheetsmith-host');
  if (state.host) detachHostMarkers(state.host);
  for (const sheet of this.sheets) {
    sheet.unbindAll();
    sheet._attach();
  }
  this.sheets.length = 0;
  state.events.unbindAll();
  state.history.clear();
  state.calc = undefined;
  if (state.host) unregisterWorkbookHost(state.host); // trial: findControl(host) answers null after destroy
  state.host = undefined;
  state.batch.onInvalidate = undefined;
}
