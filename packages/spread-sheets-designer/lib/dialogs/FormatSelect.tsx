import type { CSSProperties, FC } from 'react';
import { DialogCombo } from './DialogCombo.tsx';

interface FormatSelectProps {
  value: unknown;
  onChange: (value: string) => void;
  items: { text: string; value: string }[];
  className?: string;
  style?: CSSProperties;
  'aria-label'?: string;
}

export const FormatSelect: FC<FormatSelectProps> = ({
  value,
  onChange,
  items,
  className,
  style,
  'aria-label': ariaLabel,
}) => (
  <DialogCombo
    className={className}
    style={style}
    ariaLabel={ariaLabel ?? ''}
    value={value}
    options={items}
    onChange={(next) => onChange(String(next))}
  />
);
