/*
 * Spread Settings and Sheet Settings dialogs of the Settings tab.
 *
 * Both dialogs are one tabbed window: every ribbon button of the group opens it
 * on its own tab (observed in the trial). The tabs, groups, labels, controls and
 * combo items come from `settings-model.ts`. Like the trial, edits stay in the
 * dialog until OK writes them through the public workbook/worksheet API, so
 * Cancel leaves the sheet untouched.
 */
import React, { useMemo, type FC } from 'react';
import { Button, Checkbox, Flex, Input, Radio, Typography, theme } from 'antd';
import { DialogCombo } from './DialogCombo.tsx';
import { SettingsList } from './SettingsList.tsx';
import { NamedPatternTable } from './NamedPatternTable.tsx';
import type { DesignerApi as Designer } from '../designer-api.ts';
import {
  BUILT_IN_CUSTOM_LISTS, customListCaption, customListEntries,
  parseCustomListEntries, userCustomLists,
  type SettingField, type SettingGroup, type SettingRow as SettingRowModel, type SettingTab, type SettingValue,
} from '../settings-model.ts';
import { ColorCombo } from './ColorCombo.tsx';
import { resolveText } from '../resolve.ts';
import { SettingsGroup } from './SettingsGroup.tsx';
import { useDialogSurfaceStyle } from './useDialogSurfaceStyle.ts';

/** TASK 87: every caption from `settings-model.ts` is a `${'${res.settings.<key>}'}` placeholder;
 *  resolve it against the loaded language package (English values are byte-identical). */
const rt = (designer: Designer, value: string): string => resolveText(value, designer.resources);
/** Placeholder builder for literals first introduced by this file. */
const st = (key: string): string => `\${res.settings.${key}}`;

export interface SettingsDialogData {
  tabOption?: string;
  subTabOption?: string;
  values?: Record<string, SettingValue>;
  /** Custom Lists tab: the list currently highlighted in the left gallery. */
  customListIndex?: number;
  customListText?: string;
  /** Custom Lists tab: the user lists edited in the dialog (built-ins aside). */
  customLists?: string[][];
  /** Named Patterns tab. */
  patternName?: string;
  patternValue?: string;
  /** Named Patterns tab: the patterns edited in the dialog. */
  patterns?: { name: string; pattern: string }[];
}

const isOn = (value: SettingValue | undefined): boolean => value === true || value === 'true';

interface FieldControlProps {
  field: SettingField;
  value: SettingValue | undefined;
  designer: Designer;
  onChange: (value: SettingValue) => void;
}

const FieldControl: FC<FieldControlProps> = ({ field, value, designer, onChange }) => {
  const { token } = theme.useToken();
  switch (field.kind) {
    case 'checkbox':
      return (
        <Checkbox className={`gc-setting-checkbox${field.indent ? ' gc-setting-indent' : ''}`}
          checked={isOn(value)} onChange={(event) => onChange(event.target.checked)}>
          {rt(designer, field.label)}
        </Checkbox>
      );
    case 'combo': {
      const index = (field.options ?? []).findIndex((option) => String(option.value) === String(value ?? ''));
      return (
        <div className={`gc-setting-line${field.indent ? ' gc-setting-indent' : ''}`}>
          <Typography.Text className="gc-setting-label">{rt(designer, field.label)}</Typography.Text>
          <DialogCombo className="gc-setting-combo" ariaLabel={rt(designer, field.label)}
            style={{ width: token.controlHeight * 5, maxWidth: '100%', minWidth: 0 }}
            value={index >= 0 ? index : 0}
            options={(field.options ?? []).map((option, at) => ({ text: rt(designer, option.text), value: at }))}
            onChange={(next) => onChange(field.options?.[Number(next)]?.value ?? '')} />
        </div>
      );
    }
    case 'number':
      return (
        <label className={`gc-setting-line${field.indent ? ' gc-setting-indent' : ''}`}>
          <Typography.Text className="gc-setting-label">{rt(designer, field.label)}</Typography.Text>
          <span className="gc-setting-editor">
            <Input size="small" className="gc-setting-number" type="number" aria-label={rt(designer, field.label)}
              style={{ width: token.controlHeight * 4, maxWidth: '100%' }}
              min={field.min} max={field.max} value={Number(value ?? 0)}
              onChange={(event) => onChange(event.target.value === '' ? 0 : Number(event.target.value))} />
            {field.suffix ? <span className="gc-setting-suffix">{rt(designer, field.suffix)}</span> : null}
          </span>
        </label>
      );
    case 'color':
      return (
        <div className="gc-setting-line">
          <Typography.Text className="gc-setting-label">{rt(designer, field.label)}</Typography.Text>
          <ColorCombo value={String(value ?? '')} width={token.controlHeight * 5} ariaLabel={rt(designer, field.label)} designer={designer} onChange={onChange} />
        </div>
      );
    default:
      return <div />;
  }
};

interface FieldRowProps {
  field: SettingField;
  value: SettingValue | undefined;
  designer: Designer;
  onAction: (field: SettingField) => void;
  onChange: (value: SettingValue) => void;
}

const FieldRow: FC<FieldRowProps> = ({ field, value, designer, onAction, onChange }) => {
  if (field.kind === 'button') {
    return (
      <div className={`gc-setting-line gc-setting-line-button${field.indent ? ' gc-setting-indent' : ''}`}>
        <Typography.Text className="gc-setting-label">{rt(designer, field.label)}</Typography.Text>
        <Button size="small" className="gc-setting-button" onClick={() => onAction(field)}>{rt(designer, field.text ?? '')}</Button>
      </div>
    );
  }
  if (field.kind === 'radio') {
    // `Reference Style` and `Selection Policy` stack their choices; the Clipboard
    // header options and Auto Text choices wrap on narrow viewports.
    const radios = (
      <Flex className={`gc-setting-radios${field.inline ? ' gc-setting-radios-inline' : ''}`} vertical={!field.inline && (field.columns ?? 1) === 1}
        wrap gap="small" role="radiogroup" aria-label={rt(designer, field.label)} style={{ minWidth: 0, maxWidth: '100%' }}>
        {(field.options ?? []).map((option) => (
          <Radio key={String(option.value)} name={`gc-setting-${field.key}`} className="gc-setting-radio"
            checked={String(value ?? '') === String(option.value)} onChange={() => onChange(option.value)}>
            {rt(designer, option.text)}
          </Radio>
        ))}
      </Flex>
    );
    if (!field.label) return radios;
    if (field.inline) {
      return (
        <div className="gc-setting-line">
          <Typography.Text className="gc-setting-label">{rt(designer, field.label)}</Typography.Text>
          {radios}
        </div>
      );
    }
    return (
      <div className="gc-setting-block">
        <div className="gc-setting-label gc-setting-block-label">{rt(designer, field.label)}</div>
        {radios}
      </div>
    );
  }
  return <FieldControl field={field} value={value} designer={designer} onChange={onChange} />;
};

interface GroupBlockProps {
  group: SettingGroup;
  data: SettingsDialogData;
  designer: Designer;
  onAction: (field: SettingField) => void;
  setValue: (key: string, value: SettingValue) => void;
}

const GroupBlock: FC<GroupBlockProps> = ({ group, data, designer, onAction, setValue }) => {
  const body = group.fields.map((field) => (
    <FieldRow key={field.key} field={field} value={data.values?.[field.key]} designer={designer} onAction={onAction} onChange={(value) => setValue(field.key, value)} />
  ));
  if (!group.title) return <Flex vertical gap="small" className="gc-setting-group gc-setting-plain">{body}</Flex>;
  return <SettingsGroup title={rt(designer, group.title)} bordered={group.bordered}>{body}</SettingsGroup>;
};

/** Custom Lists tab, laid out like the trial's: lists, entries and two buttons. */
interface CustomListTabProps {
  designer: Designer;
  data: SettingsDialogData;
  update: (path: string | undefined, value: unknown) => void;
}

const CustomListTab: FC<CustomListTabProps> = ({ designer, data, update }) => {
  const { token } = theme.useToken();
  const workbook = designer.getWorkbook();
  const user = useMemo(() => data.customLists ?? userCustomLists(workbook), [data.customLists]);
  // TASK 87: the gallery name is display-only (`rt`), the caption of a real list stays the user's data.
  const lists = useMemo(
    () => [{ name: 'NEW LIST', items: [] as string[] }, ...BUILT_IN_CUSTOM_LISTS.map((items) => ({ name: customListCaption(items), items })), ...user.map((items) => ({ name: customListCaption(items), items }))],
    [user],
  );
  const index = Math.min(Math.max(0, Number(data.customListIndex ?? 0)), lists.length - 1);
  const current = lists[index];
  const text = data.customListText !== undefined ? String(data.customListText) : customListEntries(current.items);
  const builtIn = index > 0 && index <= BUILT_IN_CUSTOM_LISTS.length;
  const selectAt = (at: number): void => {
    update('customListIndex', at);
    update('customListText', customListEntries(lists[at].items));
  };
  return (
    <Flex className="gc-setting-custom-list" wrap gap="middle" align="start">
      <Flex className="gc-setting-col" vertical gap="small">
        <div className="gc-setting-label">{rt(designer, st('customLists'))}</div>
        <SettingsList label={rt(designer, st('customLists'))}
          entries={lists.map((entry, at) => ({ key: at, label: entry.name === 'NEW LIST' ? rt(designer, st('newList')) : entry.name }))}
          selected={index} onSelect={selectAt} />
      </Flex>
      <Flex className="gc-setting-col" vertical gap="small">
        <div className="gc-setting-label">{rt(designer, st('listEntries'))}</div>
        <Input.TextArea className="gc-custom-list-entries" style={{ minHeight: token.controlHeight * 7 }} aria-label={rt(designer, st('listEntries'))} value={text} onChange={(event) => update('customListText', event.target.value)} />
      </Flex>
      <Flex className="gc-custom-list-buttons" wrap gap="small">
        <Button size="small" onClick={() => {
          const items = parseCustomListEntries(text);
          if (!items.length) return;
          update('customLists', [...user, items]);
          update('customListIndex', 0);
          update('customListText', '');
        }}>{rt(designer, '${res.add}') || 'Add'}</Button>
        <Button size="small" disabled={index === 0 || builtIn} onClick={() => {
          if (index === 0 || builtIn) return;
          const next = [...user];
          next.splice(index - BUILT_IN_CUSTOM_LISTS.length - 1, 1);
          update('customLists', next);
          update('customListIndex', 0);
          update('customListText', '');
        }}>{rt(designer, '${res.delete}') || 'Delete'}</Button>
      </Flex>
    </Flex>
  );
};

/** Named Patterns tab over the public `InputMask.namedPattern()` API. */
interface NamedPatternTabProps {
  designer: Designer;
  data: SettingsDialogData;
  update: (path: string | undefined, value: unknown) => void;
}

const NamedPatternTab: FC<NamedPatternTabProps> = ({ designer, data, update }) => {
  const { token } = theme.useToken();
  const inputMask = designer.gc.Spread.Sheets.InputMask;
  const patterns = useMemo(() => data.patterns ?? (inputMask?.getNamedPatterns?.() as { name: string; pattern: string }[] ?? []), [data.patterns, inputMask]);
  const write = (next: { name: string; pattern: string }[]): void => update('patterns', next);
  const name = String(data.patternName ?? '');
  const pattern = String(data.patternValue ?? '');
  return (
    <Flex className="gc-setting-named-patterns" wrap gap="middle" align="start">
      <Flex className="gc-setting-col gc-setting-pattern-form" vertical gap="small">
        <div className="gc-setting-label">{rt(designer, st('name'))}</div>
        <Input size="small" aria-label={rt(designer, st('name'))} value={name} onChange={(event) => update('patternName', event.target.value)} />
        <div className="gc-setting-label gc-setting-pattern-label">{rt(designer, st('pattern'))}</div>
        <Input.TextArea className="gc-setting-pattern-text" style={{ minHeight: token.controlHeight * 2 }} aria-label={rt(designer, st('pattern'))} value={pattern} onChange={(event) => update('patternValue', event.target.value)} />
        <Flex className="gc-setting-pattern-buttons" wrap gap="small">
          <Button size="small" onClick={() => {
            const trimmed = name.trim();
            if (!trimmed) return;
            const rest = patterns.filter((entry) => entry.name !== trimmed);
            write([...rest, { name: trimmed, pattern }]);
          }}>{rt(designer, '${res.add}') || 'Add'}</Button>
          <Button size="small" onClick={() => {
            const trimmed = name.trim();
            if (!trimmed) return;
            write(patterns.filter((entry) => entry.name !== trimmed));
            update('patternName', '');
            update('patternValue', '');
          }}>{rt(designer, '${res.delete}') || 'Delete'}</Button>
        </Flex>
      </Flex>
      <Flex className="gc-setting-col" vertical gap="small">
        <div className="gc-setting-label">{rt(designer, st('namedPatternsList'))}</div>
        <NamedPatternTable label={rt(designer, st('namedPatternsList'))} nameLabel={rt(designer, st('name'))}
          patternLabel={rt(designer, st('pattern'))} patterns={patterns} selected={name}
          onSelect={(entry) => { update('patternName', entry.name); update('patternValue', entry.pattern); }} />
      </Flex>
    </Flex>
  );
};

/** One row of the `rows` layout: left group(s) and an optional right column.
 * TASK 111: when the left group is the titled one and the right column is a plain
 * (untitled) group, the trial draws ONE full-width group box: the legend rule spans
 * the whole tab and both columns start below it, top-aligned. */
interface SettingRowProps {
  row: SettingRowModel;
  data: SettingsDialogData;
  designer: Designer;
  onAction: (field: SettingField) => void;
  setValue: (key: string, value: SettingValue) => void;
}

const SettingRow: FC<SettingRowProps> = ({ row, data, designer, onAction, setValue }) => {
  const field = (f: SettingField) => (
    <FieldRow key={f.key} field={f} value={data.values?.[f.key]} designer={designer} onAction={onAction} onChange={(value) => setValue(f.key, value)} />
  );
  const left = row.groups[0];
  const wide = row.groups.length === 1 && !!row.right?.length && !!left?.title;
  if (wide && left?.title) {
    return (
      <SettingsGroup title={rt(designer, left.title)} bordered={left.bordered} wide>
        <Flex className="gc-setting-group-cols" wrap gap="middle" align="start">
          <Flex className="gc-setting-group-col" vertical gap="small">{left.fields.map(field)}</Flex>
          <Flex className="gc-setting-group-col" vertical gap="small">{row.right?.map((group, at) => <React.Fragment key={at}>{group.fields.map(field)}</React.Fragment>)}</Flex>
        </Flex>
      </SettingsGroup>
    );
  }
  return (
    <Flex className="gc-setting-row" wrap gap="middle" align="start">
      {row.groups.map((group, at) => <GroupBlock key={at} group={group} data={data} designer={designer} onAction={onAction} setValue={setValue} />)}
      {row.right?.length ? <Flex className="gc-setting-row-right" vertical gap="small">{row.right.map((group, at) => <GroupBlock key={at} group={group} data={data} designer={designer} onAction={onAction} setValue={setValue} />)}</Flex> : null}
    </Flex>
  );
};

interface TabBodyProps {
  tab: SettingTab;
  subTab: string;
  designer: Designer;
  data: SettingsDialogData;
  update: (path: string | undefined, value: unknown) => void;
  onAction: (field: SettingField) => void;
  setValue: (key: string, value: SettingValue) => void;
}

const TabBody: FC<TabBodyProps> = ({ tab, subTab, designer, data, update, onAction, setValue }) => {
  if (tab.key === 'customList') return <CustomListTab designer={designer} data={data} update={update} />;
  if (tab.key === 'namedPattern') return <NamedPatternTab designer={designer} data={data} update={update} />;
  const rows = tab.subTabs?.length ? (tab.subTabs.find((entry) => entry.key === subTab)?.rows ?? []) : tab.rows;
  return (
    <Flex className="gc-setting-tab" vertical gap="middle">
      {tab.subTabs?.length ? (
        <Flex className="gc-setting-subtabs" wrap gap="small" role="tablist">
          {tab.subTabs.map((entry) => (
            <Button key={entry.key} type={entry.key === subTab ? 'primary' : 'default'} size="small" role="tab" aria-selected={entry.key === subTab}
              onClick={() => update('subTabOption', entry.key)}>{rt(designer, entry.text)}</Button>
          ))}
        </Flex>
      ) : null}
      {rows.map((row, index) => <SettingRow key={index} row={row} data={data} designer={designer} onAction={onAction} setValue={setValue} />)}
    </Flex>
  );
};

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

export const SettingsBody: FC<SettingsBodyProps> = ({ designer, data, update, tabs, kind }) => {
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
    <Flex className={`gc-settings-dialog gc-${kind}-settings`} vertical gap="middle" style={surfaceStyle}>
      <Flex className="gc-settings-tabs" wrap gap="small" role="tablist" aria-label={rt(designer, kind === 'spread' ? st('spreadSettings') : st('sheetSettings'))}>
        {tabs.map((tab) => (
          <Button key={tab.key} type={tab.key === active.key ? 'primary' : 'default'} size="small" role="tab" aria-selected={tab.key === active.key}
            onClick={() => update('tabOption', tab.key)}>{rt(designer, tab.text)}</Button>
        ))}
      </Flex>
      <TabBody tab={active} subTab={subTab} designer={designer} data={data} update={update} onAction={onAction} setValue={setValue} />
    </Flex>
  );
};
