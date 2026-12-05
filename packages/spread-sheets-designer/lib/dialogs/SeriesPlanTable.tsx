import { Flex, Table, Typography, theme } from 'antd';
import type { FC } from 'react';
import type { ChartSeriesPlan } from './chart-series-plan.ts';
import {
  useSeriesPlanTableColumns,
  type SeriesPlanColumnProps,
} from './useSeriesPlanTableColumns.tsx';
import { T } from './t.ts';

interface SeriesPlanTableProps extends SeriesPlanColumnProps {
  series: ChartSeriesPlan[];
}

/** Shared Custom Combination editor for Insert Chart and Change Chart Type. */
export const SeriesPlanTable: FC<SeriesPlanTableProps> = ({
  series,
  ...columnProps
}) => {
  const { token } = theme.useToken();
  const columns = useSeriesPlanTableColumns(columnProps);
  return (
    <Flex
      vertical
      gap="small"
      className="gc-chart-type-custom"
      style={{ minWidth: 0 }}
    >
      <Typography.Text className="gc-chart-type-custom-title">
        {T(
          'chooseTheChartTypeAndAxisForYourDataSeries',
          'Choose the chart type and axis for your data series:',
        )}
      </Typography.Text>
      <div
        className="gc-chart-type-series"
        style={{ overflow: 'auto', maxHeight: token.controlHeight * 8 }}
      >
        <Table
          aria-label={T('dataSeries', 'Data series')}
          size="small"
          columns={columns}
          dataSource={series.map((row, index) => ({ ...row, index }))}
          rowKey="index"
          pagination={false}
          style={{ minWidth: token.controlHeight * 12 }}
          tableLayout="fixed"
          locale={{ emptyText: null }}
        />
      </div>
    </Flex>
  );
};
