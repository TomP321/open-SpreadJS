import type { DesignerApi as Designer } from '../designer-api.ts';

export interface Props {
  designer: Designer;
  data: Record<string, unknown>;
  update: (path: string | undefined, value: unknown) => void;
}
