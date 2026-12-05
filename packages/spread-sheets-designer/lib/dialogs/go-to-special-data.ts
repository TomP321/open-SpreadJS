export interface GoToSpecialData {
  option: string;
  numbers: boolean;
  text: boolean;
  logicals: boolean;
  errors: boolean;
  level: string;
}

// Preserve the exported readonly tuple and its literal members.
export const goToSpecialOptions = [
  'notes',
  'constants',
  'formulas',
  'blanks',
  'currentRegion',
  'currentArray',
  'objects',
  'rowDifferences',
  'columnDifferences',
  'precedents',
  'dependents',
  'lastCell',
  'visibleCells',
  'conditionalFormats',
  'dataValidation',
] as const;
