import { createContext, useContext } from 'react';
import type { DesignerApi, DialogData } from '../designer-api.ts';

/** The draft and actions scoped to a single template dialog. */
interface TemplateRenderState {
  designer: DesignerApi;
  data: DialogData;
  update: (path: string | undefined, value: unknown) => void;
  rerender: () => void;
}

export const TemplateRenderContext = createContext<TemplateRenderState | null>(
  null,
);

export function useTemplateRenderContext(): TemplateRenderState {
  const state = useContext(TemplateRenderContext);
  if (!state) throw new Error('Template renderer requires a dialog context');
  return state;
}
