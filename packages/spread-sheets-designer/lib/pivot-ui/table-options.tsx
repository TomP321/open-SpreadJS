import { Checkbox, Flex, Input, Tabs, Typography } from 'antd';
import type { FC } from 'react';
import { T } from '../dialogs/t.ts';
import type { PivotDataProps } from './types.ts';

const TABS = [
  'Printing',
  'Layout & Format',
  'Data',
  'Totals & Filters',
  'Display',
  'Calculation',
];

export const PivotTableOptionsBody: FC<PivotDataProps> = ({ data, update }) => {
  const printing = (
    <Flex vertical gap="small">
      <Typography.Text>{T('print', 'Print')}</Typography.Text>
      <Checkbox
        className="gc-template-checkbox"
        checked={!!data.printExpandCollapse}
        onChange={(event) =>
          update('printExpandCollapse', event.target.checked)
        }
      >
        {T(
          'printExpandCollapseButtonsWhenDisplayedOnPivotTable',
          'Print expand/collapse buttons when displayed on PivotTable',
        )}
      </Checkbox>
      <Checkbox
        className="gc-template-checkbox"
        checked={!!data.repeatRowLabels}
        onChange={(event) => update('repeatRowLabels', event.target.checked)}
      >
        {T(
          'repeatRowLabelsOnEachPrintedPage',
          'Repeat row labels on each printed page',
        )}
      </Checkbox>
      <Checkbox
        className="gc-template-checkbox"
        checked={!!data.setPrintTitles}
        onChange={(event) => update('setPrintTitles', event.target.checked)}
      >
        {T('setPrintTitles', 'Set print titles')}
      </Checkbox>
    </Flex>
  );
  return (
    <Flex vertical gap="small">
      <Typography.Text>
        {T('pivotTableName', 'PivotTable Name:')}
      </Typography.Text>
      <Input
        size="small"
        value={String(data.pivotName ?? '')}
        onChange={(event) => update('pivotName', event.target.value)}
        aria-label={T('pivotTableName2', 'PivotTable Name')}
      />
      <Tabs
        size="small"
        defaultActiveKey="printing"
        destroyOnHidden
        items={TABS.map((label) => ({
          key: label.toLowerCase(),
          label,
          children: label === 'Printing' ? printing : null,
        }))}
      />
    </Flex>
  );
};
