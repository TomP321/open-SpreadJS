import { raw, type SparkDialogSpec } from './types.ts';

export const rangeVarianceImageSpecs: Record<string, SparkDialogSpec> = {
  RANGEBLOCKSPARKLINE: {
    title: 'RangeBlockSparkline Dialog',
    fields: [
      { key: 'data', label: 'Data Range:', kind: 'range', def: '' },
      { key: 'binding', label: 'BindingObject:', kind: 'text', def: '' },
    ],
    args: (v) => [raw(v, 'data'), raw(v, 'binding')],
  },
  VARISPARKLINE: {
    title: 'VariSparkline Setting',
    fields: [
      { key: 'variance', label: 'Variance:', kind: 'text', def: '"0"' },
      { key: 'reference', label: 'Reference:', kind: 'text', def: '""' },
      { key: 'mini', label: 'Mini:', kind: 'number', def: '0' },
      { key: 'maxi', label: 'Maxi:', kind: 'number', def: '0' },
      { key: 'mark', label: 'Mark:', kind: 'number', def: '0' },
      { key: 'tickUnit', label: 'TickUnit:', kind: 'number', def: '0' },
      { key: 'colorPositive', label: 'ColorPositive:', kind: 'text', def: '' },
      { key: 'colorNegative', label: 'ColorNegative:', kind: 'text', def: '' },
    ],
    args: (v) =>
      [
        'variance',
        'reference',
        'mini',
        'maxi',
        'mark',
        'tickUnit',
        'colorPositive',
        'colorNegative',
      ].map((key) => raw(v, key)),
  },
  LOLLIPOPVARISPARKLINE: {
    title: 'Lollipop Variance Sparkline Setting',
    fields: [
      { key: 'plannedValue', label: 'PlannedValue:', kind: 'text', def: '"0"' },
      { key: 'actualValue', label: 'ActualValue:', kind: 'text', def: '""' },
      { key: 'index', label: 'Index:', kind: 'number', def: '0' },
      { key: 'absolute', label: 'Absolute', kind: 'text', def: 'TRUE' },
      { key: 'mini', label: 'Mini:', kind: 'number', def: '0' },
      { key: 'maxi', label: 'Maxi:', kind: 'number', def: '0' },
      { key: 'reference', label: 'Reference:', kind: 'number', def: '0' },
      { key: 'tickUnit', label: 'TickUnit:', kind: 'text', def: 'TRUE' },
      { key: 'colorPositive', label: 'ColorPositive:', kind: 'text', def: '' },
      { key: 'colorNegative', label: 'ColorNegative:', kind: 'text', def: '' },
    ],
    args: (v) =>
      [
        'plannedValue',
        'actualValue',
        'index',
        'absolute',
        'mini',
        'maxi',
        'reference',
        'tickUnit',
        'colorPositive',
        'colorNegative',
      ].map((key) => raw(v, key)),
  },
  IMAGE: {
    title: 'ImageSparkline Setting',
    // "Insert Image Function": the trial prefills the first slot quoted ("0").
    fields: [
      { key: 'source', label: 'Source:', kind: 'text', def: '"0"' },
      { key: 'altText', label: 'AltText:', kind: 'text', def: '""' },
      {
        key: 'sizing',
        label: 'Sizing:',
        kind: 'select',
        def: '0',
        options: [
          { text: '0 (default)', value: '0' },
          { text: '1 (property)', value: '1' },
          { text: '2 (cell)', value: '2' },
        ],
      },
      { key: 'height', label: 'Height:', kind: 'number', def: '0' },
      { key: 'width', label: 'Width:', kind: 'number', def: '0' },
    ],
    args: (v) =>
      ['source', 'altText', 'sizing', 'height', 'width'].map((key) =>
        raw(v, key),
      ),
  },
};
