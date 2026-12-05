import type {
  GrandTotalPosition,
  SubtotalsPosition,
  DisplayFields,
  CalcItemAggregation,
} from './type-enums.ts';
export interface IPivotTableOption {
  allowMultipleFiltersPerField?: boolean;
  fillDownLabels?: boolean;
  insertBlankLineAfterEachItem?: boolean;
  grandTotalPosition?: GrandTotalPosition;
  subtotalsPosition?: SubtotalsPosition;
  displayFieldsInPageFilterArea?: DisplayFields;
  reportFilterFieldsPerColumn?: number;
  bandRows?: boolean;
  bandColumns?: boolean;
  showRowHeader?: boolean;
  showColumnHeader?: boolean;
  showDrill?: boolean;
  showMissing?: boolean;
  missingCaption?: string | number;
  rowLabelIndent?: number;
  printDrill?: boolean;
  itemPrintTitles?: boolean;
  fieldPrintTitles?: boolean;
  showFilter?: boolean;
  showToolTip?: boolean;
  mergeItem?: boolean;
  isShowErrorValue?: boolean;
  errorValueInfo?: string;
  rowHeaderCaption?: string;
  colHeaderCaption?: string;
  showHeaders?: boolean;
  calcItemAggregation?: CalcItemAggregation;
  enableDataValueEditing?: boolean;
  hideValuesRow?: boolean;
}
