import { Checkbox, type TableColumnsType } from 'antd';
import {
  SERIES_CHART_TYPES,
  type ChartSeriesPlan,
} from './chart-series-plan.ts';
import { DialogCombo } from './DialogCombo.tsx';
import { uiKey } from '../resolve.ts';
import { T } from './t.ts';

export interface SeriesPlanColumnProps {
  displayName: (name: string) => string;
  typeNameOf: (value: number) => string;
  update: (path: string | undefined, value: unknown) => void;
}

interface IndexedSeries extends ChartSeriesPlan {
  index: number;
}

export const useSeriesPlanTableColumns = ({
  displayName,
  typeNameOf,
  update,
}: SeriesPlanColumnProps): TableColumnsType<IndexedSeries> => [
  {
    title: T('seriesName', 'Series Name'),
    key: 'name',
    render: (_, row) => displayName(row.name),
    ellipsis: true,
  },
  {
    title: T('chartType', 'Chart Type'),
    key: 'type',
    render: (_, row) => (
      <DialogCombo
        ariaLabel={`Chart type for ${row.name}`}
        value={typeNameOf(row.chartType)}
        options={SERIES_CHART_TYPES.map((option) => ({
          text: T(uiKey(option.label), option.label),
          value: option.typeName,
        }))}
        onChange={(next) => update(`seriesType.${row.index}`, String(next))}
      />
    ),
  },
  {
    title: T('secondaryAxis', 'Secondary Axis'),
    key: 'axis',
    align: 'center',
    render: (_, row) => (
      <Checkbox
        aria-label={`Secondary axis for ${row.name}`}
        checked={row.axisGroup === 1}
        onChange={(event) =>
          update(`seriesAxis.${row.index}`, event.target.checked ? 1 : 0)
        }
      />
    ),
  },
];
