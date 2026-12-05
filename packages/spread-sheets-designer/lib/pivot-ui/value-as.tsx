import { Flex, Select, Typography } from 'antd';
import type { FC } from 'react';
import { SHOW_DATA_AS_ITEMS } from '../pivot-designer.ts';
import { T } from '../dialogs/t.ts';
import { PivotOptionList } from './pivot-option-list.tsx';
import { useDesigner } from '../store.ts';
import type { PivotDataProps } from './types.ts';

export const ValueAs: FC<PivotDataProps> = ({ data, update }) => {
  const designer = useDesigner();
  const pivot = designer.activePivot();
  const showDataAs = Number(data.showDataAs ?? 0);
  const needsBase = showDataAs >= 4 && showDataAs <= 13;
  const baseFields = pivot
    ? pivot
        .getFieldsByArea()
        .filter((field) => field.pivotArea !== 3)
        .map((field) => field.sourceName)
        .filter((name, i, all) => all.indexOf(name) === i)
    : [];
  const baseField = String(data.baseField ?? baseFields[0] ?? '');
  const baseItems =
    needsBase && pivot ? ['(all)', ...pivot.getItemsByField(baseField)] : [];
  return (
    <Flex vertical gap="small">
      <Typography.Text>{T('showValueAs2', 'Show value as')}</Typography.Text>
      <Select
        size="small"
        virtual={false}
        value={showDataAs}
        aria-label={T('showValueAs2', 'Show value as')}
        options={SHOW_DATA_AS_ITEMS.map((item) => ({
          label: T(item.labelKey, item.text),
          value: item.value,
        }))}
        onChange={(value) => update('showDataAs', value)}
      />
      <Flex gap="small">
        <Flex vertical flex={1}>
          <Typography.Text>{T('baseField', 'Base field:')}</Typography.Text>
          <PivotOptionList
            label={T('baseField', 'Base field:')}
            disabled={!needsBase}
            options={baseFields.map((name) => ({
              label: name,
              selected: baseField === name,
              onSelect: () => update('baseField', name),
            }))}
          />
        </Flex>
        <Flex vertical flex={1}>
          <Typography.Text>{T('baseItem', 'Base item:')}</Typography.Text>
          <PivotOptionList
            label={T('baseItem', 'Base item:')}
            disabled={!needsBase}
            options={baseItems.map((name) => ({
              label: name,
              selected: String(data.baseItem ?? '(all)') === name,
              onSelect: () => update('baseItem', name),
            }))}
          />
        </Flex>
      </Flex>
    </Flex>
  );
};
