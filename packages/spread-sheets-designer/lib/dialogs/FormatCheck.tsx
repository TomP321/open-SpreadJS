import type { CSSProperties, FC } from 'react';
import { RowCheckbox } from './RowCheckbox.tsx';

interface FormatCheckProps {
  text: string;
  checked: boolean;
  onChange: (value: boolean) => void;
  className?: string;
  style?: CSSProperties;
}

export const FormatCheck: FC<FormatCheckProps> = ({
  text,
  checked,
  onChange,
  className,
  style,
}) => (
  <RowCheckbox
    className={className}
    style={style}
    label={text}
    checked={checked}
    onChange={onChange}
  />
);
