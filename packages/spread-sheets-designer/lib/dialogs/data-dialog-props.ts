import type { DesignerApi as Designer, DialogData } from '../designer-api.ts';

export interface BodyProps {
  designer: Designer;
  data: DialogData;
  update: (path: string | undefined, value: unknown) => void;
}
