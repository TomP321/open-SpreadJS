import { Table } from 'antd';
import type { FC } from 'react';
import type { ChartSeriesPlan } from './ChartTypeDialogs.tsx';
import { useSeriesPlanTableColumns, type SeriesPlanColumnProps } from './useSeriesPlanTableColumns.tsx';
import { T } from './t.ts';

interface SeriesPlanTableProps extends SeriesPlanColumnProps {
  series: ChartSeriesPlan[];
}

/** Shared Custom Combination editor for Insert Chart and Change Chart Type. */
export const SeriesPlanTable: FC<SeriesPlanTableProps> = ({ series, ...columnProps }) => {
  const columns = useSeriesPlanTableColumns(columnProps);
  return <div className="gc-chart-type-custom">
    <div className="gc-chart-type-custom-title">{T('chooseTheChartTypeAndAxisForYourDataSeries', 'Choose the chart type and axis for your data series:')}</div>
    <div className="gc-chart-type-series">
      <Table aria-label={T('dataSeries', 'Data series')} size="small" columns={columns}
        dataSource={series.map((row, index) => ({ ...row, index }))}
        rowKey="index" pagination={false} tableLayout="fixed" locale={{ emptyText: null }} />
    </div>
  </div>;
};
