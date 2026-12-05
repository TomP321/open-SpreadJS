import { type FC } from 'react';
import { theme } from 'antd';
import type { DesignerApi as Designer } from '../designer-api.ts';
import { ColorCombo } from './ColorCombo.tsx';
import { normalizeHex } from './normalize-format-hex.ts';

/* TASK 146 (format-cells tab "Cell Button"/"Padding"): the trial's colour editors are combos
 * with a dropdown button. (The number editors already use the `Spinner` widget above.) */
export const FORMAT_COLOR_PRESETS = [
  '#000000',
  '#ffffff',
  '#ff0000',
  '#00b050',
  '#0070c0',
  '#ffc000',
  '#7030a0',
  '#808080',
];

interface ColorFieldProps {
  value: unknown;
  onChange: (v: string) => void;
  label: string;
  className?: string;
  designer: Designer;
  width?: number;
}

export const ColorField: FC<ColorFieldProps> = ({
  value,
  onChange,
  label,
  designer,
  width,
}) => {
  const { token } = theme.useToken();
  return (
    <ColorCombo
      width={width ?? token.controlHeight * 4}
      ariaLabel={label}
      designer={designer}
      value={normalizeHex(value)}
      onChange={(next) => onChange(String(next))}
    />
  );
};
