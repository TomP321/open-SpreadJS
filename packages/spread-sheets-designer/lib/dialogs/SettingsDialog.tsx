/*
 * Spread Settings and Sheet Settings dialogs of the Settings tab.
 *
 * Both dialogs are one tabbed window: every ribbon button of the group opens it
 * on its own tab (observed in the trial). The tabs, groups, labels, controls and
 * combo items come from `settings-model.ts`. Like the trial, edits stay in the
 * dialog until OK writes them through the public workbook/worksheet API, so
 * Cancel leaves the sheet untouched.
 */
import type { FC } from 'react';
import { Button, Flex } from 'antd';
import type { DesignerApi as Designer } from '../designer-api.ts';
import type {
  SettingField,
  SettingTab,
  SettingValue,
} from '../settings-model.ts';
import { useDialogSurfaceStyle } from './useDialogSurfaceStyle.ts';
import {
  SettingsDialogContext,
  type SettingsDialogData,
} from './settings-dialog-context.ts';
import { TabBody } from './SettingsTabBody.tsx';
import { rt, st } from './settings-labels.ts';

export type { SettingsDialogData } from './settings-dialog-context.ts';

/**
 * Shared body of both Settings dialogs.
 * `onApply` receives the changed values so the designer can push them through
 * the workbook/worksheet adapters and repaint.
 */
interface SettingsBodyProps {
  designer: Designer;
  data: SettingsDialogData;
  update: (path: string | undefined, value: unknown) => void;
  tabs: SettingTab[];
  kind: 'spread' | 'sheet';
}

export const SettingsBody: FC<SettingsBodyProps> = ({
  designer,
  data,
  update,
  tabs,
  kind,
}) => {
  const surfaceStyle = useDialogSurfaceStyle();
  const active = tabs.find((tab) => tab.key === data.tabOption) ?? tabs[0];
  const subTab = String(data.subTabOption ?? active.subTabs?.[0]?.key ?? '');
  const setValue = (key: string, value: SettingValue): void => {
    update('values', { ...(data.values ?? {}), [key]: value });
  };
  const onAction = (field: SettingField): void => {
    if (field.key === 'builtInFileIcons') designer.showBuiltInFileIcons();
    else designer.showTabStyleSettings();
  };
  return (
    <Flex
      className={`gc-settings-dialog gc-${kind}-settings`}
      vertical
      gap="middle"
      style={surfaceStyle}
    >
      <Flex
        className="gc-settings-tabs"
        wrap
        gap="small"
        role="tablist"
        aria-label={rt(
          designer,
          kind === 'spread' ? st('spreadSettings') : st('sheetSettings'),
        )}
      >
        {tabs.map((tab) => (
          <Button
            key={tab.key}
            type={tab.key === active.key ? 'primary' : 'default'}
            size="small"
            role="tab"
            aria-selected={tab.key === active.key}
            onClick={() => update('tabOption', tab.key)}
          >
            {rt(designer, tab.text)}
          </Button>
        ))}
      </Flex>
      <SettingsDialogContext.Provider
        value={{ designer, data, update, onAction, setValue }}
      >
        <TabBody tab={active} subTab={subTab} />
      </SettingsDialogContext.Provider>
    </Flex>
  );
};
