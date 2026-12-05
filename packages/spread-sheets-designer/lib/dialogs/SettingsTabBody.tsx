import type { FC } from 'react';
import { Button, Flex } from 'antd';
import type { SettingTab } from '../settings-model.ts';
import { CustomListTab } from './CustomListTab.tsx';
import { NamedPatternTab } from './NamedPatternTab.tsx';
import { SettingRow } from './SettingRow.tsx';
import { useSettingsDialogContext } from './settings-dialog-context.ts';
import { rt } from './settings-labels.ts';

interface TabBodyProps {
  tab: SettingTab;
  subTab: string;
}

export const TabBody: FC<TabBodyProps> = ({ tab, subTab }) => {
  const { designer, update } = useSettingsDialogContext();
  if (tab.key === 'customList') return <CustomListTab />;
  if (tab.key === 'namedPattern') return <NamedPatternTab />;
  const rows = tab.subTabs?.length
    ? (tab.subTabs.find((entry) => entry.key === subTab)?.rows ?? [])
    : tab.rows;
  return (
    <Flex className="gc-setting-tab" vertical gap="middle">
      {tab.subTabs?.length ? (
        <Flex className="gc-setting-subtabs" wrap gap="small" role="tablist">
          {tab.subTabs.map((entry) => (
            <Button
              key={entry.key}
              type={entry.key === subTab ? 'primary' : 'default'}
              size="small"
              role="tab"
              aria-selected={entry.key === subTab}
              onClick={() => update('subTabOption', entry.key)}
            >
              {rt(designer, entry.text)}
            </Button>
          ))}
        </Flex>
      ) : null}
      {rows.map((row, index) => (
        <SettingRow key={index} row={row} />
      ))}
    </Flex>
  );
};
