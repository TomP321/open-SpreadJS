import { originalDeclarationDoc } from './contract-docs.ts';

const calculationEnums = [
  'DataPosition',
  'DateGroupType',
  'PivotAdvancedDateFilterBy',
  'PivotCaptionFilterOperator',
  'PivotConditionType',
  'PivotDataType',
  'PivotDateFilterOperator',
  'PivotShowDataAs',
  'PivotShowDataAsBaseItemType',
  'PivotSourceFieldType',
  'PivotTop10FilterOperator',
  'PivotTop10FilterType',
  'PivotValueFilterOperator',
  'SortType',
  'SubtotalType',
];

const reportEnums = [
  'CalcItemAggregation',
  'DisplayFields',
  'GrandTotalPosition',
  'PivotAreaAxisType',
  'PivotAreaReference',
  'PivotAreaType',
  'PivotPanelLayoutType',
  'PivotPanelSection',
  'PivotTableFieldType',
  'PivotTableLayoutType',
  'SubtotalsPosition',
];

/** Raccoglie la documentazione originale degli enum di calcolo e report pivot. */
export function pivotEnumContractDocs(): Map<string, string> {
  const paths = [
    ...calculationEnums.map((name) => `GC.Pivot.${name}`),
    ...reportEnums.map((name) => `GC.Spread.Pivot.${name}`),
  ];
  return new Map(
    paths.map((path) => [
      path,
      originalDeclarationDoc(path, 'generated/enums.ts'),
    ]),
  );
}
