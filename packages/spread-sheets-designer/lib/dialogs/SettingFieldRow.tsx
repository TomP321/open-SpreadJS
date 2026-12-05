import type { FC } from 'react';
import { Button, Flex, Radio, Typography } from 'antd';
import type { SettingField, SettingValue } from '../settings-model.ts';
import { FieldControl } from './SettingFieldControl.tsx';
import { useSettingsDialogContext } from './settings-dialog-context.ts';
import { rt } from './settings-labels.ts';

interface FieldRowProps {
  field: SettingField;
}

export const FieldRow: FC<FieldRowProps> = ({ field }) => {
  const { data, designer, onAction, setValue } = useSettingsDialogContext();
  const value = data.values?.[field.key];
  const onChange = (next: SettingValue): void => setValue(field.key, next);
  if (field.kind === 'button') {
    return (
      <div
        className={`gc-setting-line gc-setting-line-button${field.indent ? ' gc-setting-indent' : ''}`}
      >
        <Typography.Text className="gc-setting-label">
          {rt(designer, field.label)}
        </Typography.Text>
        <Button
          size="small"
          className="gc-setting-button"
          onClick={() => onAction(field)}
        >
          {rt(designer, field.text ?? '')}
        </Button>
      </div>
    );
  }
  if (field.kind === 'radio') {
    // `Reference Style` and `Selection Policy` stack their choices; the Clipboard
    // header options and Auto Text choices wrap on narrow viewports.
    const radios = (
      <Flex
        className={`gc-setting-radios${field.inline ? ' gc-setting-radios-inline' : ''}`}
        vertical={!field.inline && (field.columns ?? 1) === 1}
        wrap
        gap="small"
        role="radiogroup"
        aria-label={rt(designer, field.label)}
        style={{ minWidth: 0, maxWidth: '100%' }}
      >
        {(field.options ?? []).map((option) => (
          <Radio
            key={String(option.value)}
            name={`gc-setting-${field.key}`}
            className="gc-setting-radio"
            checked={String(value ?? '') === String(option.value)}
            onChange={() => onChange(option.value)}
          >
            {rt(designer, option.text)}
          </Radio>
        ))}
      </Flex>
    );
    if (!field.label) return radios;
    if (field.inline) {
      return (
        <div className="gc-setting-line">
          <Typography.Text className="gc-setting-label">
            {rt(designer, field.label)}
          </Typography.Text>
          {radios}
        </div>
      );
    }
    return (
      <div className="gc-setting-block">
        <div className="gc-setting-label gc-setting-block-label">
          {rt(designer, field.label)}
        </div>
        {radios}
      </div>
    );
  }
  return <FieldControl field={field} value={value} onChange={onChange} />;
};
