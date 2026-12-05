import type { DesignerApi as Designer } from '../designer-api.ts';

/* ----------------------------------------------------------------- body --- */

export interface ChartTypeDialogProps {
  designer: Designer;
  data: Record<string, unknown>;
  update: (path: string | undefined, value: unknown) => void;
}
