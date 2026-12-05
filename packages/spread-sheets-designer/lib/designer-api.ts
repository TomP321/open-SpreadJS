/**
 * Shared designer contracts: the dialog/message-box data shapes and the
 * public surface of the Designer used by the command, ribbon and dialog
 * helper modules.
 *
 * This module is a LEAF: it imports types from the core bridge and the
 * public option types only, never from `designer.ts` or the UI, so any
 * module can depend on it without creating an import cycle. `Designer`
 * (in designer.ts) structurally implements `DesignerApi`.
 */
import type {
  IDesignerCommandContext,
  MessageBoxIcon,
  MessageBoxButtons,
} from './types.ts';
import type {
  MessageBoxCallback,
  DesignerEventHandler,
} from './designer-api/dialog-contracts.ts';
import type { DesignerShellState } from './designer-api/shell-state.ts';
import type { DesignerSessionState } from './designer-api/session-state.ts';
import type { DesignerLifecycleCommands } from './designer-api/lifecycle-commands.ts';
import type { DesignerFormattingCommands } from './designer-api/formatting-commands.ts';
import type { DesignerSheetDataCommands } from './designer-api/sheet-data-commands.ts';
import type { DesignerObjectViewCommands } from './designer-api/object-view-commands.ts';

export type {
  DialogData,
  DesignerEventHandler,
  DialogSuccessCallback,
  DialogValidCallback,
  DialogErrorCallback,
  MessageBoxCallback,
  DialogState,
  MessageBoxState,
} from './designer-api/dialog-contracts.ts';
export type {
  SaveFileDialogState,
  SaveFileResult,
} from './designer-api/file-contracts.ts';
export type {
  DockPane,
  DesignerEvents,
  ContextMenuState,
  RibbonMenuState,
  DrawTool,
  CommentUiFacade,
  ClipCell,
  ClipboardData,
} from './designer-api/interaction-contracts.ts';
export type {
  FindSearchOptions,
  FindSearchResult,
  DesignerFindController,
} from './designer-api/find-contracts.ts';

/**
 * The public surface of the Designer class that the command, state, dialog,
 * shape and ribbon helper modules rely on. Keeping it here (instead of
 * importing the class) lets those modules be imported BY designer.ts without
 * an import cycle.
 */
export interface DesignerApi
  extends
    IDesignerCommandContext,
    DesignerShellState,
    DesignerSessionState,
    DesignerLifecycleCommands,
    DesignerFormattingCommands,
    DesignerSheetDataCommands,
    DesignerObjectViewCommands {
  /* dialogs & message boxes */
  showMessageBox(
    text: string,
    title: string,
    icon: MessageBoxIcon,
    successCallback?: MessageBoxCallback,
    errCallback?: () => void,
    buttons?: MessageBoxButtons,
  ): void;
  showMessageBox(
    text: string,
    title: string,
    icon: MessageBoxIcon,
    successCallback?: DesignerEventHandler,
    errCallback?: DesignerEventHandler,
    buttons?: MessageBoxButtons,
  ): void;
}
