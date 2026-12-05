import { Flex, Input, Typography } from 'antd';
import type { FC } from 'react';
import { T } from '../dialogs/t.ts';
import type { PivotDataProps } from './types.ts';

export const PivotDialogHeader: FC<PivotDataProps> = ({ data, update }) => (
  <Flex vertical gap="small">
    <Flex justify="space-between" align="center" gap="small">
      <Typography.Text>{T('sourceName', 'Source Name:')}</Typography.Text>
      <Typography.Text ellipsis={{ tooltip: true }}>
        {String(data.sourceName ?? '')}
      </Typography.Text>
    </Flex>
    <Flex vertical gap="small">
      <Typography.Text>{T('customName', 'Custom Name:')}</Typography.Text>
      <Input
        size="small"
        value={String(data.customName ?? '')}
        onChange={(event) => update('customName', event.target.value)}
        aria-label={T('customName2', 'Custom Name')}
      />
    </Flex>
  </Flex>
);
