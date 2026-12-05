import type { FC } from 'react';
import type { BodyProps } from './data-dialog-props.ts';
import { theme, Flex, Typography, Button } from 'antd';
import { T } from './t.ts';
import { DialogCombo } from './DialogCombo.tsx';
import { ColorCombo } from './ColorCombo.tsx';
import { IconPicker } from './ValidationIconPicker.tsx';

export const HIGHLIGHT_POSITIONS = [
  'Top Left',
  'Top Right',
  'Bottom Right',
  'Bottom Left',
  'Outside Left',
  'Outside Right',
];
// TASK 149 (it enum, validation/Stile evidenziazione): the trial's Position combo options are dialog
// resources — `?lang=it` translates them (T resolves the `dialogs` subtree).
const HIGHLIGHT_POSITION_KEYS = [
  'topLeft',
  'topRight',
  'bottomRight',
  'bottomLeft',
  'outsideLeft',
  'outsideRight',
];

export const ValidationHighlightBody: FC<BodyProps> = ({
  designer,
  data,
  update,
}) => {
  const type = Number(data.highlightType ?? 0);
  const position = Number(data.highlightPosition ?? 4);
  const { token } = theme.useToken();
  return (
    <Flex vertical gap="small" className="gc-dv-highlight">
      <Flex wrap gap="small" align="center" className="gc-dv-row">
        <Typography.Text
          style={{ flex: `1 1 ${token.controlHeight * 3}px`, minWidth: 0 }}
        >
          {T('style2', 'Style:')}
        </Typography.Text>
        <DialogCombo
          style={{ flex: '1 1 auto', minWidth: 0 }}
          className="gc-dv-highlight-type"
          ariaLabel={T('style2', 'Style:')}
          value={type}
          options={[
            { text: T('circle', 'Circle'), value: 0 },
            { text: T('dogear', 'Dogear'), value: 1 },
            { text: T('icon', 'Icon'), value: 2 },
          ]}
          onChange={(value) => update('highlightType', Number(value))}
        />
      </Flex>
      <Flex wrap gap="small" align="center" className="gc-dv-row">
        <Typography.Text
          style={{ flex: `1 1 ${token.controlHeight * 3}px`, minWidth: 0 }}
        >
          {T('color2', 'Color:')}
        </Typography.Text>
        {/* TASK 149 (enum/validation Highlight Style ctrl "combobox|Color:"): the trial shows a swatch
         * combo (theme + standard colour gallery), not a native color input. */}
        <ColorCombo
          width={token.controlHeight * 3}
          ariaLabel={T('color2', 'Color:')}
          designer={designer}
          value={normalizeHex(String(data.highlightColor ?? 'red'))}
          onChange={(value) => update('highlightColor', String(value))}
        />
      </Flex>
      {type === 2 && (
        <>
          <Flex wrap gap="small" align="center" className="gc-dv-row">
            <Typography.Text
              style={{ flex: `1 1 ${token.controlHeight * 3}px`, minWidth: 0 }}
            >
              {T('position', 'Position:')}
            </Typography.Text>
            <DialogCombo
              style={{ flex: '1 1 auto', minWidth: 0 }}
              className="gc-dv-highlight-position"
              ariaLabel={T('position', 'Position:')}
              value={position}
              options={HIGHLIGHT_POSITIONS.map((text, value) => ({
                text: T(HIGHLIGHT_POSITION_KEYS[value], text),
                value,
              }))}
              onChange={(value) => update('highlightPosition', Number(value))}
            />
          </Flex>
          <Flex wrap gap="small" align="center" className="gc-dv-row">
            <Typography.Text
              style={{ flex: `1 1 ${token.controlHeight * 3}px`, minWidth: 0 }}
            >
              {T('icon', 'Icon')}
            </Typography.Text>
            <span className="gc-dv-icon-row">
              <Button
                size="small"
                className="gc-dv-select-icon"
                onClick={() => update('iconPickerOpen', true)}
              >
                {T('selectIcon', 'Select Icon')}
              </Button>
            </span>
          </Flex>
        </>
      )}
      {data.iconPickerOpen === true && (
        <IconPicker designer={designer} data={data} update={update} />
      )}
    </Flex>
  );
};

function normalizeHex(value: string): string {
  if (/^#[0-9a-f]{6}$/i.test(value)) return value;
  const named: Record<string, string> = {
    red: '#ff0000',
    blue: '#0000ff',
    green: '#008000',
    yellow: '#ffff00',
    black: '#000000',
    white: '#ffffff',
  };
  return named[value.toLowerCase()] ?? '#ff0000';
}
