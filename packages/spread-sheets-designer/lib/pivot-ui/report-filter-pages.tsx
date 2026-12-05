import { Flex, List, Typography } from 'antd';
import type { FC } from 'react';
import { T } from '../dialogs/t.ts';
import { stringList } from './calc-model.ts';
import type { DialogData } from '../designer-api.ts';

export interface ReportFilterPagesBodyProps {
  data: DialogData;
}

export const ReportFilterPagesBody: FC<ReportFilterPagesBodyProps> = ({
  data,
}) => (
  <Flex vertical gap="small">
    <Typography.Text>
      {T('showAllReportFilterPagesOf', 'Show all report filter pages of:')}
    </Typography.Text>
    <List
      size="small"
      bordered
      dataSource={stringList(data.filterFields)}
      renderItem={(name) => <List.Item>{name}</List.Item>}
    />
  </Flex>
);
