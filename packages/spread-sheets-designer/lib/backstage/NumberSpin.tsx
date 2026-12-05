import { InputNumber } from 'antd';
import type { FC } from 'react';

interface NumberSpinProps {
  value: string;
  onChange: (value: string) => void;
  label: string;
}

export const NumberSpin: FC<NumberSpinProps> = ({ value, onChange, label }) => (
  <InputNumber
    aria-label={label}
    stringMode
    min="1"
    value={value || null}
    onChange={(next) => onChange(next ?? '')}
  />
);
