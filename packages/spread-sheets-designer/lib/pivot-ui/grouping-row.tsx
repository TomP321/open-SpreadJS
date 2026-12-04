import { Checkbox, Flex, Input } from 'antd';
import type { FC } from 'react';

export interface GroupingRowProps {
  checked: boolean;
  onChecked: (value: boolean) => void;
  label: string;
  value: string;
  onChange: (value: string) => void;
  inputId: string;
}

export const GroupingRow: FC<GroupingRowProps> = ({ checked, onChecked, label, value, onChange, inputId }) => (
  <Flex align="center" gap="small">
    <Checkbox className="gc-template-checkbox" checked={checked} onChange={(event) => onChecked(event.target.checked)} aria-label={label} />
    <label htmlFor={inputId}>{label}</label>
    <Input size="small" id={inputId} value={value} onChange={(event) => onChange(event.target.value)} />
  </Flex>
);
