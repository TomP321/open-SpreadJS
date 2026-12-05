import { Flex, Input, Radio, Typography } from 'antd';
import type { FC } from 'react';
import { T } from '../dialogs/t.ts';
import type { PivotDataProps, PivotBodyProps } from './types.ts';

export const MovePivotTableBody: FC<PivotDataProps> = ({ data, update }) => {
  const existing = data.placement === 'existing';
  return (
    <Flex vertical gap="small" className="gc-pivot-placement">
      <Typography.Text>
        {T(
          'chooseWhereYouWantThePivotTableReportToBePlaced',
          'Choose where you want the PivotTable report to be placed',
        )}
      </Typography.Text>
      <Radio.Group
        value={existing ? 'existing' : 'new'}
        onChange={(event) => update('placement', event.target.value)}
      >
        <Flex vertical>
          <Radio className="gc-template-radio" value="new">
            {T('newWorksheet', 'New Worksheet')}
          </Radio>
          <Radio className="gc-template-radio" value="existing">
            {T('existingWorksheet', 'Existing Worksheet')}
          </Radio>
        </Flex>
      </Radio.Group>
      <Input
        size="small"
        className="gc-pivot-location"
        disabled={!existing}
        value={String(data.location ?? '')}
        aria-label={T('location', 'Location')}
        onChange={(event) => update('location', event.target.value)}
      />
    </Flex>
  );
};

export const InsertPivotTableBody: FC<PivotBodyProps> = ({ data, update }) => (
  <Flex vertical gap="small" className="gc-pivot-create">
    <Typography.Text>
      {T(
        'chooseTheDataThatYouWantToAnalyze',
        'Choose the data that you want to analyze',
      )}
    </Typography.Text>
    <Input
      size="small"
      className="gc-pivot-range"
      value={String(data.range ?? '')}
      aria-label={T('tableRange', 'Table/Range')}
      onChange={(event) => update('range', event.target.value)}
    />
    <MovePivotTableBody data={data} update={update} />
  </Flex>
);
