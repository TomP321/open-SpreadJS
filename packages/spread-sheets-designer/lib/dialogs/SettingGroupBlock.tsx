import type { FC } from 'react';
import { Flex } from 'antd';
import type { SettingGroup } from '../settings-model.ts';
import { SettingsGroup } from './SettingsGroup.tsx';
import { FieldRow } from './SettingFieldRow.tsx';
import { useSettingsDialogContext } from './settings-dialog-context.ts';
import { rt } from './settings-labels.ts';

interface GroupBlockProps {
  group: SettingGroup;
}

export const GroupBlock: FC<GroupBlockProps> = ({ group }) => {
  const { designer } = useSettingsDialogContext();
  const body = group.fields.map((field) => (
    <FieldRow key={field.key} field={field} />
  ));
  if (!group.title)
    return (
      <Flex vertical gap="small" className="gc-setting-group gc-setting-plain">
        {body}
      </Flex>
    );
  return (
    <SettingsGroup title={rt(designer, group.title)} bordered={group.bordered}>
      {body}
    </SettingsGroup>
  );
};
