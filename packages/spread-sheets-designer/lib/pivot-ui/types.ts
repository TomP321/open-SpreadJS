import type { DesignerApi, DialogData } from '../designer-api.ts';

export interface PivotDataProps {
  data: DialogData;
  update: (path: string | undefined, value: unknown) => void;
}

export interface PivotBodyProps extends PivotDataProps {
  designer: DesignerApi;
}
