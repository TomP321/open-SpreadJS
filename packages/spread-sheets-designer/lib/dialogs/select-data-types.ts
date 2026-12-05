import type { DesignerApi as Designer } from '../designer-api.ts';

/** One row of the dialog's working copy of the series list. */
export interface SelectDataSeriesDraft {
  name: string;
  values: string;
}

/** The dialog data `showSelectDataDialog` builds. */
export interface SelectDataDraft {
  chartName: string;
  range: string;
  /** The trial starts from the chart's own orientation and flips it on Switch Row/Column. */
  rowsAsSeries: boolean;
  series: SelectDataSeriesDraft[];
  categoryRange: string;
  categories: string[];
  selected: number;
}

export interface SelectDataBodyProps {
  designer: Designer;
  data: SelectDataDraft;
  update: (path: string, value: unknown) => void;
}
