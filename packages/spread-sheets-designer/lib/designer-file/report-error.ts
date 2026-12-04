import type { DesignerApi as Designer } from '../designer-api.ts';
import { messageText } from '../resolve.ts';

export function reportIoError(d: Designer, actionKey: string, actionFallback: string, error: unknown): void {
  const message = error && typeof error === 'object' && 'errorMessage' in (error as Record<string, unknown>)
    ? String((error as Record<string, unknown>).errorMessage)
    : String((error as Error | undefined)?.message ?? error);
  d.showMessageBox(messageText(d, 'openFailed', 'Cannot open the specified file.\n{0}', [message]), messageText(d, actionKey, actionFallback), 3);
}
