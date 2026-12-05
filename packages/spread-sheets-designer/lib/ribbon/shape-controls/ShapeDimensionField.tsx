import { Flex, InputNumber, Typography } from 'antd';
import type { FC } from 'react';

interface ShapeDimensionFieldProps {
  label: string;
  value: number | null;
  onChange: (value: number | null) => void;
}

export const ShapeDimensionField: FC<ShapeDimensionFieldProps> = ({
  label,
  value,
  onChange,
}) => (
  <Flex align="center" justify="space-between" gap="small" wrap>
    <Typography.Text>{label}</Typography.Text>
    <InputNumber
      size="small"
      aria-label={label}
      value={value}
      onChange={onChange}
      changeOnBlur={false}
      onKeyDown={(event) => {
        if (event.key !== 'Enter') return;
        const entered = Number(event.currentTarget.value);
        if (Number.isFinite(entered) && entered > 0) onChange(entered);
      }}
    />
  </Flex>
);
