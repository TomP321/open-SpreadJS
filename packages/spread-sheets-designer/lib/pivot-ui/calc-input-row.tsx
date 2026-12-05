import { Button, Flex, Input, Typography } from 'antd';
import type { FC } from 'react';

export interface CalcInputRowProps {
  label: string;
  inputLabel: string;
  value: string;
  onChange: (value: string) => void;
  action: string;
  onAction: () => void;
}

export const CalcInputRow: FC<CalcInputRowProps> = ({
  label,
  inputLabel,
  value,
  onChange,
  action,
  onAction,
}) => (
  <Flex align="center" gap="small">
    <Typography.Text>{label}</Typography.Text>
    <Input
      size="small"
      value={value}
      aria-label={inputLabel}
      onChange={(event) => onChange(event.target.value)}
    />
    <Button size="small" onClick={onAction}>
      {action}
    </Button>
  </Flex>
);
