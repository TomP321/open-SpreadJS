import { Flex, Input, Slider, Typography, theme } from 'antd';
import { useState, type FC } from 'react';
import type { DesignerApi as Designer } from '../designer-api.ts';
import { resolveText, getResources } from '../resolve.ts';
import { ColorSpectrum } from './ColorSpectrum.tsx';
import { hslChannels, type Hsl } from './hsl-channels.ts';

interface TabColorEditorProps {
  designer?: Designer;
  data: Record<string, unknown>;
  update: (path: string, value: unknown) => void;
}

const CHANNELS: readonly ['red', 'green', 'blue'] = ['red', 'green', 'blue'];

export const TabColorEditor: FC<TabColorEditorProps> = ({
  designer,
  data,
  update,
}) => {
  const { token } = theme.useToken();
  const [hsl, setHsl] = useState<Hsl>({ h: 0, s: 0, l: 1 });
  const caption = (key: string, fallback: string): string =>
    resolveText(
      `\${res.dialogs.${key}}`,
      designer?.resources ?? getResources(),
    ) || fallback;
  const rgb = CHANNELS.map((key) =>
    Math.max(0, Math.min(255, Number(data[key]) || 0)),
  );
  const color = CHANNELS.every((key) => data[key] === '')
    ? 'transparent'
    : `rgb(${rgb.join(',')})`;
  const select = (next: Hsl): void => {
    setHsl(next);
    update('pickerSelected', true);
    hslChannels(next).forEach((channel, index) =>
      update(CHANNELS[index], channel),
    );
  };
  // Half-percent steps (the reference bar has 160 pixel levels), so a mid-bar click lands on 50 %.
  const changeLightness = (value: number): void =>
    select({ ...hsl, l: Math.round(value * 2) / 200 });
  const swatch = {
    height: token.controlHeightSM,
    border: `${token.lineWidth}px solid ${token.colorBorder}`,
    borderRadius: token.borderRadiusSM,
  };

  return (
    <Flex vertical gap="middle" className="gc-tab-color-editor">
      <Flex gap="middle" align="stretch">
        <ColorSpectrum
          label={caption('colorSpectrum', 'Color spectrum')}
          onChange={(h, s) => select({ ...hsl, h, s })}
        />
        <Slider
          orientation="vertical"
          min={0}
          max={100}
          step={0.01}
          value={hsl.l * 100}
          className="gc-tab-color-lightness"
          tabIndex={-1}
          ariaLabelForHandle={caption('lightness', 'Lightness')}
          included={false}
          tooltip={{ open: false }}
          styles={{
            root: { marginBlock: 0 },
            rail: {
              background: `linear-gradient(to bottom, white, hsl(${hsl.h * 360} ${hsl.s * 100}% 50%), black)`,
            },
          }}
          onChange={changeLightness}
          onChangeComplete={changeLightness}
        />
      </Flex>
      <Flex gap="middle" wrap justify="space-between">
        <Flex
          vertical
          gap="small"
          flex={`1 1 ${token.controlHeight * 4}px`}
          style={{ minWidth: 0 }}
        >
          {CHANNELS.map((channel, index) => (
            <RgbField
              key={channel}
              label={`${caption(channel, channel[0].toUpperCase() + channel.slice(1))}:`}
              value={data[channel] === '' ? '' : rgb[index]}
              onChange={(value) => {
                update('pickerSelected', false);
                update(channel, value);
              }}
            />
          ))}
        </Flex>
        <Flex
          vertical
          gap="small"
          flex={`1 1 ${token.controlHeight * 4}px`}
          style={{ minWidth: 0 }}
        >
          <Typography.Text>{caption('newColor', 'New')}</Typography.Text>
          <div style={{ ...swatch, background: color }} />
          <div style={swatch} />
          <Typography.Text>
            {caption('currentColor', 'Current')}
          </Typography.Text>
        </Flex>
      </Flex>
    </Flex>
  );
};

interface RgbFieldProps {
  label: string;
  value: string | number;
  onChange: (value: string) => void;
}

const RgbField: FC<RgbFieldProps> = ({ label, value, onChange }) => {
  const { token } = theme.useToken();
  return (
    <Flex
      component="label"
      align="center"
      gap="small"
      wrap
      justify="space-between"
    >
      <Typography.Text>{label}</Typography.Text>
      <Input
        size="small"
        style={{ width: token.controlHeight * 3, maxWidth: '100%' }}
        type="number"
        min={0}
        max={255}
        aria-label={label}
        value={value}
        onChange={(event) => onChange(event.target.value)}
      />
    </Flex>
  );
};
