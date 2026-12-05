import React, { type FC } from 'react';
import { Flex } from 'antd';
import type {
  SettingField,
  SettingRow as SettingRowModel,
} from '../settings-model.ts';
import { SettingsGroup } from './SettingsGroup.tsx';
import { FieldRow } from './SettingFieldRow.tsx';
import { GroupBlock } from './SettingGroupBlock.tsx';
import { useSettingsDialogContext } from './settings-dialog-context.ts';
import { rt } from './settings-labels.ts';

/** One row of the `rows` layout: left group(s) and an optional right column.
 * TASK 111: when the left group is the titled one and the right column is a plain
 * (untitled) group, the trial draws ONE full-width group box: the legend rule spans
 * the whole tab and both columns start below it, top-aligned. */
interface SettingRowProps {
  row: SettingRowModel;
}

export const SettingRow: FC<SettingRowProps> = ({ row }) => {
  const { designer } = useSettingsDialogContext();
  const field = (f: SettingField) => <FieldRow key={f.key} field={f} />;
  const left = row.groups[0];
  const wide = row.groups.length === 1 && !!row.right?.length && !!left?.title;
  if (wide && left?.title) {
    return (
      <SettingsGroup
        title={rt(designer, left.title)}
        bordered={left.bordered}
        wide
      >
        <Flex className="gc-setting-group-cols" wrap gap="middle" align="start">
          <Flex className="gc-setting-group-col" vertical gap="small">
            {left.fields.map(field)}
          </Flex>
          <Flex className="gc-setting-group-col" vertical gap="small">
            {row.right?.map((group, at) => (
              <React.Fragment key={at}>
                {group.fields.map(field)}
              </React.Fragment>
            ))}
          </Flex>
        </Flex>
      </SettingsGroup>
    );
  }
  return (
    <Flex className="gc-setting-row" wrap gap="middle" align="start">
      {row.groups.map((group, at) => (
        <GroupBlock key={at} group={group} />
      ))}
      {row.right?.length ? (
        <Flex className="gc-setting-row-right" vertical gap="small">
          {row.right.map((group, at) => (
            <GroupBlock key={at} group={group} />
          ))}
        </Flex>
      ) : null}
    </Flex>
  );
};
