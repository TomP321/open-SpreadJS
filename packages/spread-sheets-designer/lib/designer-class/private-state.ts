import type { Root } from 'react-dom/client';
import type { Designer } from '../designer.ts';
import type {
  DialogState,
  DesignerEventHandler,
  SaveFileResult,
} from '../designer-api.ts';
import type { Workbook } from '../core-internals.ts';
import type { IDesignerConfig, ITheme } from '../types.ts';

interface DesignerPrivateState {
  workbook: Workbook;
  ownsWorkbook: boolean;
  releaseContextMenu?: () => void;
  config: IDesignerConfig;
  theme: ITheme;
  root: Root;
  version: number;
  subscribers: Set<() => void>;
  frame: number;
  events: Partial<Record<string, DesignerEventHandler[]>>;
  disposed: boolean;
  _dialogBelow: DialogState[];
  saveFileDialogDone: ((result: SaveFileResult | null) => void) | null;
  bindWorkbookEvents(): void;
  updateGlobalCommands(): void;
}

/** Internal view of the existing instance, not a separate state object. */
export function designerPrivateState(designer: Designer): DesignerPrivateState {
  // The class keeps its original private declarations and prototype; only these
  // implementation modules need the structural view of those TypeScript-private fields.
  return designer as unknown as DesignerPrivateState;
}
