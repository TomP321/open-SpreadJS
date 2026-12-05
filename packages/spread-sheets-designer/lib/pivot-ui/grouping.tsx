import { Flex, Input, InputNumber, Typography } from 'antd';
import { useContext, type FC } from 'react';
import { DesignerContext } from '../store.ts';
import { globalGC } from '../app-helpers.ts';
import { uiDateFormats } from '../ui-date-format.ts';
import { T } from '../dialogs/t.ts';
import { GroupingRow } from './grouping-row.tsx';
import { PivotOptionList } from './pivot-option-list.tsx';
import type { PivotDataProps } from './types.ts';

const GROUP_UNITS = [
  'groupSeconds',
  'groupMinutes',
  'groupHours',
  'groupDays',
  'groupMonths',
  'groupQuarters',
  'groupYears',
];

export const PivotGroupingBody: FC<PivotDataProps> = ({ data, update }) => {
  const designer = useContext(DesignerContext);
  const isDate = data.kind !== 'number';
  const dateFormat = isDate
    ? uiDateFormats(designer?.gc ?? globalGC()).date
    : undefined;
  const bys = Array.isArray(data.bys) ? data.bys.map(Boolean) : [];
  const options = GROUP_UNITS.map((key, unit) => ({
    label: T(key, key),
    selected: !!bys[unit],
    onSelect: () => {
      const next = [...bys];
      next[unit] = !next[unit];
      update('bys', next);
    },
  }));
  return (
    <Flex vertical gap="small">
      <Typography.Text>{T('auto', 'Auto')}</Typography.Text>
      <GroupingRow
        dateFormat={dateFormat}
        inputId="gc-grouping-start"
        checked={data.startEnabled !== false}
        onChecked={(value) => update('startEnabled', value)}
        label={T('startingAt', 'Starting at:')}
        value={String(data.start ?? '')}
        onChange={(value) => update('start', value)}
      />
      <GroupingRow
        dateFormat={dateFormat}
        inputId="gc-grouping-end"
        checked={data.endEnabled !== false}
        onChecked={(value) => update('endEnabled', value)}
        label={T('endingAt', 'Ending at:')}
        value={String(data.end ?? '')}
        onChange={(value) => update('end', value)}
      />
      {isDate ? (
        <>
          <Typography.Text>{T('byLabel', 'By:')}</Typography.Text>
          <PivotOptionList
            label={T('byLabel', 'By:')}
            options={options}
            multiple
          />
          <Flex align="center" justify="end" gap="small">
            <label htmlFor="gc-grouping-interval">
              {T('numberOfDays', 'Number of days:')}
            </label>
            <InputNumber
              id="gc-grouping-interval"
              size="small"
              stringMode
              min="1"
              step="1"
              disabled={!bys[3]}
              value={String(data.interval ?? '1')}
              onChange={(value) => update('interval', value ?? '')}
            />
          </Flex>
        </>
      ) : (
        <Flex align="center" gap="small">
          <Typography.Text>{T('byLabel', 'By:')}</Typography.Text>
          <Input
            size="small"
            value={String(data.by ?? '')}
            onChange={(event) => update('by', event.target.value)}
            aria-label={T('byLabel', 'By:')}
          />
        </Flex>
      )}
    </Flex>
  );
};
