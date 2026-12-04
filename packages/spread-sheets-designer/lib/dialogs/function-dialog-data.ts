import type { DesignerApi as Designer } from '../designer-api.ts';

export interface FunctionDialogData {
  /** Active gallery of the Insert Function dialog. */
  category?: string;
  search?: string;
  /** Selected function name. */
  function?: string;
  /** Function Arguments rows, one entry per parameter. */
  args?: string[];
}

export interface FunctionDialogProps {
  designer: Designer;
  data: FunctionDialogData;
  update: (path: string | undefined, value: unknown) => void;
}
