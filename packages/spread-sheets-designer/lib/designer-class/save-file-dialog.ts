import type { Designer } from '../designer.ts';
import type { SaveFileDialogState, SaveFileResult } from '../designer-api.ts';
import { designerPrivateState } from './private-state.ts';

export function designerOpenSaveFileDialog(
  designer: Designer,
  kind: SaveFileDialogState['kind'],
): Promise<SaveFileResult | null> {
  const state = designerPrivateState(designer);
  if (designer.saveFileDialog) designer.closeSaveFileDialog(null);
  designer.saveFileDialog = { kind, nonce: Date.now() };
  designer.invalidateNow();
  return new Promise<SaveFileResult | null>((resolve) => {
    state.saveFileDialogDone = resolve;
  });
}

export function designerCloseSaveFileDialog(
  designer: Designer,
  result: SaveFileResult | null,
): void {
  const state = designerPrivateState(designer);
  if (!designer.saveFileDialog) return;
  designer.saveFileDialog = null;
  const done = state.saveFileDialogDone;
  state.saveFileDialogDone = null;
  designer.invalidateNow();
  done?.(result);
}
