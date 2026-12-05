import { Input, type InputProps } from 'antd';
import type { FC } from 'react';

interface FormatInputProps extends Omit<InputProps, 'value' | 'onChange'> {
  value: unknown;
  onChange: (value: string) => void;
}

export const FormatInput: FC<FormatInputProps> = ({
  value,
  onChange,
  ...props
}) => (
  <Input
    size="small"
    {...props}
    value={String(value ?? '')}
    onChange={(event) => onChange(event.target.value)}
  />
);
