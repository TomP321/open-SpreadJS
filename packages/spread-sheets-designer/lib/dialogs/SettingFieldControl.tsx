import type { FC } from 'react';
import { Checkbox, Input, Typography, theme } from 'antd';
import { DialogCombo } from './DialogCombo.tsx';
import type { SettingField, SettingValue } from '../settings-model.ts';
import { ColorCombo } from './ColorCombo.tsx';
import { useSettingsDialogContext } from './settings-dialog-context.ts';
import { rt } from './settings-labels.ts';

const isOn = (value: SettingValue | undefined): boolean =>
  value === true || value === 'true';

interface FieldControlProps {
  field: SettingField;
  value: SettingValue | undefined;
  onChange: (value: SettingValue) => void;
}

export const FieldControl: FC<FieldControlProps> = ({
  field,
  value,
  onChange,
}) => {
  const { designer } = useSettingsDialogContext();
  const { token } = theme.useToken();
  switch (field.kind) {
    case 'checkbox':
      return (
        <Checkbox
          className={`gc-setting-checkbox${field.indent ? ' gc-setting-indent' : ''}`}
          checked={isOn(value)}
          onChange={(event) => onChange(event.target.checked)}
        >
          {rt(designer, field.label)}
        </Checkbox>
      );
    case 'combo': {
      const index = (field.options ?? []).findIndex(
        (option) => String(option.value) === String(value ?? ''),
      );
      return (
        <div
          className={`gc-setting-line${field.indent ? ' gc-setting-indent' : ''}`}
        >
          <Typography.Text className="gc-setting-label">
            {rt(designer, field.label)}
          </Typography.Text>
          <DialogCombo
            className="gc-setting-combo"
            ariaLabel={rt(designer, field.label)}
            style={{
              width: token.controlHeight * 5,
              maxWidth: '100%',
              minWidth: 0,
            }}
            value={index >= 0 ? index : 0}
            options={(field.options ?? []).map((option, at) => ({
              text: rt(designer, option.text),
              value: at,
            }))}
            onChange={(next) =>
              onChange(field.options?.[Number(next)]?.value ?? '')
            }
          />
        </div>
      );
    }
    case 'number':
      return (
        <label
          className={`gc-setting-line${field.indent ? ' gc-setting-indent' : ''}`}
        >
          <Typography.Text className="gc-setting-label">
            {rt(designer, field.label)}
          </Typography.Text>
          <span className="gc-setting-editor">
            <Input
              size="small"
              className="gc-setting-number"
              type="number"
              aria-label={rt(designer, field.label)}
              style={{ width: token.controlHeight * 4, maxWidth: '100%' }}
              min={field.min}
              max={field.max}
              value={Number(value ?? 0)}
              onChange={(event) =>
                onChange(
                  event.target.value === '' ? 0 : Number(event.target.value),
                )
              }
            />
            {field.suffix ? (
              <span className="gc-setting-suffix">
                {rt(designer, field.suffix)}
              </span>
            ) : null}
          </span>
        </label>
      );
    case 'color':
      return (
        <div className="gc-setting-line">
          <Typography.Text className="gc-setting-label">
            {rt(designer, field.label)}
          </Typography.Text>
          <ColorCombo
            value={String(value ?? '')}
            width={token.controlHeight * 5}
            ariaLabel={rt(designer, field.label)}
            designer={designer}
            onChange={onChange}
          />
        </div>
      );
    default:
      return <div />;
  }
};
