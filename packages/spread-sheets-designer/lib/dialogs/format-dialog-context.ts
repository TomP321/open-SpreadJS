import { createContext, useContext } from 'react';
import type { DesignerApi as Designer } from '../designer-api.ts';

export interface FormatDialogProps {
  designer: Designer;
  data: Record<string, unknown>;
  update: (path: string | undefined, value: unknown) => void;
}

/** Format tabs share the draft of their nearest FormatDialogContent, not global state. */
export const FormatDialogContext = createContext<FormatDialogProps | null>(
  null,
);

export function useFormatDialogContext(): FormatDialogProps {
  const state = useContext(FormatDialogContext);
  if (!state) throw new Error('Format editor requires a FormatDialogContent');
  return state;
}
