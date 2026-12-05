import { raw, type SparkDialogSpec } from './types.ts';

export const barCalendarSpecs: Record<string, SparkDialogSpec> = {
  HBARSPARKLINE: {
    title: 'HbarSparkline Setting',
    fields: [
      { key: 'value', label: 'Value:', kind: 'text', def: '"0"' },
      { key: 'colorScheme', label: 'ColorScheme:', kind: 'text', def: '"0"' },
    ],
    args: (v) => [raw(v, 'value'), raw(v, 'colorScheme')],
  },
  VBARSPARKLINE: {
    title: 'VbarSparkline Setting',
    fields: [
      { key: 'value', label: 'Value:', kind: 'text', def: '"0"' },
      { key: 'colorScheme', label: 'ColorScheme:', kind: 'text', def: '"0"' },
    ],
    args: (v) => [raw(v, 'value'), raw(v, 'colorScheme')],
  },
  MONTHSPARKLINE: {
    title: 'MonthSparkline Dialog',
    // Trial: MONTHSPARKLINE(,1,L2,"lightgray","lightgreen","green","darkgreen").
    fields: [
      { key: 'year', label: 'Year:', kind: 'text', def: '' },
      { key: 'month', label: 'Month:', kind: 'number', def: '1' },
      { key: 'data', label: 'Data Range:', kind: 'range', def: '' },
    ],
    args: (v) => [
      raw(v, 'year'),
      raw(v, 'month') || '1',
      raw(v, 'data'),
      '"lightgray"',
      '"lightgreen"',
      '"green"',
      '"darkgreen"',
    ],
  },
  YEARSPARKLINE: {
    title: 'YearSparkline Dialog',
    fields: [
      { key: 'year', label: 'Year:', kind: 'text', def: '' },
      { key: 'data', label: 'Data Range:', kind: 'range', def: '' },
    ],
    args: (v) => [raw(v, 'year'), raw(v, 'data')],
  },
};
