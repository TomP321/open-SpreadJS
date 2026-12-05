import { InputNumber } from 'antd';
import type { FC } from 'react';
import { ShapeField } from './ShapeField.tsx';

interface ShapeNumberFieldProps {
  label: string;
  value: number;
  min?: number;
  max?: number;
  step?: number;
  onChange: (value: number) => void;
}

export const ShapeNumberField: FC<ShapeNumberFieldProps> = ({
  label,
  value,
  min,
  max,
  step,
  onChange,
}) => (
  <ShapeField label={label}>
    <InputNumber
      aria-label={label}
      size="small"
      value={value}
      min={min}
      max={max}
      step={step}
      onChange={(next) => onChange(next ?? 0)}
    />
  </ShapeField>
);
