import { useMemo, type FC } from 'react';
import { Button, Flex, Input, theme } from 'antd';
import { SettingsList } from './SettingsList.tsx';
import {
  BUILT_IN_CUSTOM_LISTS,
  customListCaption,
  customListEntries,
  parseCustomListEntries,
  userCustomLists,
} from '../settings-model.ts';
import { useSettingsDialogContext } from './settings-dialog-context.ts';
import { rt, st } from './settings-labels.ts';

/** Custom Lists tab, laid out like the trial's: lists, entries and two buttons. */
export const CustomListTab: FC = () => {
  const { designer, data, update } = useSettingsDialogContext();
  const { token } = theme.useToken();
  const workbook = designer.getWorkbook();
  const user = useMemo(
    () => data.customLists ?? userCustomLists(workbook),
    [data.customLists],
  );
  // TASK 87: the gallery name is display-only (`rt`), the caption of a real list stays the user's data.
  const lists = useMemo<{ name: string; items: string[] }[]>(
    () => [
      { name: 'NEW LIST', items: [] },
      ...BUILT_IN_CUSTOM_LISTS.map((items) => ({
        name: customListCaption(items),
        items,
      })),
      ...user.map((items) => ({ name: customListCaption(items), items })),
    ],
    [user],
  );
  const index = Math.min(
    Math.max(0, Number(data.customListIndex ?? 0)),
    lists.length - 1,
  );
  const current = lists[index];
  const text =
    data.customListText !== undefined
      ? String(data.customListText)
      : customListEntries(current.items);
  const builtIn = index > 0 && index <= BUILT_IN_CUSTOM_LISTS.length;
  const selectAt = (at: number): void => {
    update('customListIndex', at);
    update('customListText', customListEntries(lists[at].items));
  };
  return (
    <Flex className="gc-setting-custom-list" wrap gap="middle" align="start">
      <Flex className="gc-setting-col" vertical gap="small">
        <div className="gc-setting-label">
          {rt(designer, st('customLists'))}
        </div>
        <SettingsList
          label={rt(designer, st('customLists'))}
          entries={lists.map((entry, at) => ({
            key: at,
            label:
              entry.name === 'NEW LIST'
                ? rt(designer, st('newList'))
                : entry.name,
          }))}
          selected={index}
          onSelect={selectAt}
        />
      </Flex>
      <Flex className="gc-setting-col" vertical gap="small">
        <div className="gc-setting-label">
          {rt(designer, st('listEntries'))}
        </div>
        <Input.TextArea
          className="gc-custom-list-entries"
          style={{ minHeight: token.controlHeight * 7 }}
          aria-label={rt(designer, st('listEntries'))}
          value={text}
          onChange={(event) => update('customListText', event.target.value)}
        />
      </Flex>
      <Flex className="gc-custom-list-buttons" wrap gap="small">
        <Button
          size="small"
          onClick={() => {
            const items = parseCustomListEntries(text);
            if (!items.length) return;
            update('customLists', [...user, items]);
            update('customListIndex', 0);
            update('customListText', '');
          }}
        >
          {rt(designer, '${res.add}') || 'Add'}
        </Button>
        <Button
          size="small"
          disabled={index === 0 || builtIn}
          onClick={() => {
            if (index === 0 || builtIn) return;
            const next = [...user];
            next.splice(index - BUILT_IN_CUSTOM_LISTS.length - 1, 1);
            update('customLists', next);
            update('customListIndex', 0);
            update('customListText', '');
          }}
        >
          {rt(designer, '${res.delete}') || 'Delete'}
        </Button>
      </Flex>
    </Flex>
  );
};
