import type { DesignerApi as Designer } from '../designer-api.ts';
import { messageText } from '../resolve.ts';

export function reportIoError(
  d: Designer,
  actionKey: string,
  actionFallback: string,
  error: unknown,
): void {
  // The fallback retains the optional message lookup on arbitrary thrown values.
  const message =
    error && typeof error === 'object' && 'errorMessage' in error
      ? String(error.errorMessage)
      : String((error as Error | undefined)?.message ?? error);
  d.showMessageBox(
    messageText(d, 'openFailed', 'Cannot open the specified file.\n{0}', [
      message,
    ]),
    messageText(d, actionKey, actionFallback),
    3,
  );
}
