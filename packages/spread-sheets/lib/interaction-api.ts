import type { InteractionEditingStatusApi } from './interaction-editing-status.ts';
import type { InteractionAutoSumApi } from './interaction-auto-sum.ts';
import type { InteractionStartEditApi } from './interaction-start-edit.ts';
import type { InteractionPositionEditorApi } from './interaction-position-editor.ts';
import type { InteractionEndEditApi } from './interaction-end-edit.ts';
import type { InteractionAbandonEditApi } from './interaction-abandon-edit.ts';
import type { InteractionNavigateApi } from './interaction-navigate.ts';
import type { InteractionValidationDropdownApi } from './interaction-validation-dropdown.ts';
import type { InteractionValidationRetryApi } from './interaction-validation-retry.ts';
import type { InteractionClipboardApiApi } from './interaction-clipboard-api.ts';
import type { InteractionPasteValuesApi } from './interaction-paste-values.ts';
import type { InteractionPasteSpecialApi } from './interaction-paste-special.ts';
import type { InteractionFocusKeyboardApi } from './interaction-focus-keyboard.ts';
import type { InteractionOpenFilterApi } from './interaction-open-filter.ts';
import type { InteractionCellButtonApi } from './interaction-cell-button.ts';
import type { InteractionDestroyApi } from './interaction-destroy.ts';
// Public method groups installed on the original Interaction prototype.
declare module './interaction.ts' {
  interface Interaction
    extends
      InteractionEditingStatusApi,
      InteractionAutoSumApi,
      InteractionStartEditApi,
      InteractionPositionEditorApi,
      InteractionEndEditApi,
      InteractionAbandonEditApi,
      InteractionNavigateApi,
      InteractionValidationDropdownApi,
      InteractionValidationRetryApi,
      InteractionClipboardApiApi,
      InteractionPasteValuesApi,
      InteractionPasteSpecialApi,
      InteractionFocusKeyboardApi,
      InteractionOpenFilterApi,
      InteractionCellButtonApi,
      InteractionDestroyApi {}
}
