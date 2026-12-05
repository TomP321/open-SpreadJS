import type { LiveWorkbookOptions } from './sheet-common.ts';
import type { Workbook } from './workbook.ts';
import type { InteractionState } from './interaction-state.ts';
export const interactionClipboardApiMethods = {
  _copySelection(cut: boolean): void {
    this.copy(null, cut);
  },
  /** Clear the pending copy/cut state (after a cut-paste completes the move). */
  _clearClipboard(): void {
    this.clipboard = undefined;
    this.cut = false;
    this.view.copiedRange = undefined;
    // Keep the legacy falsy numeric sentinel even when the platform timer type is NodeJS.Timeout.
    if (this.ants) {
      clearInterval(this.ants);
      this.ants = 0 as never;
    }
    this.view.drawSelection();
  },
  /** TASK 136: workbook options read through the property-or-method form the trial exposes. */
  workbookOptions(): LiveWorkbookOptions {
    // Consumers may install a callable options accessor although the public member is typed as an object.
    const raw = this.view.workbook.options as
      LiveWorkbookOptions | ((this: Workbook) => LiveWorkbookOptions);
    return typeof raw === 'function' ? raw.call(this.view.workbook) : raw;
  },
} satisfies ThisType<InteractionState>;
export interface InteractionClipboardApiApi {
  _copySelection(cut: boolean): void;
  /** Clear the pending copy/cut state (after a cut-paste completes the move). */
  _clearClipboard(): void;
}
