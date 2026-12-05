import { Flex, Input, Typography, theme } from 'antd';
import type { FC } from 'react';
import { RangePickerTrigger } from './RangePickerTrigger.tsx';
import { T } from './t.ts';

interface FunctionArgumentFieldProps {
  parameter: string;
  value: string;
  picking: boolean;
  onFocus: () => void;
  onChange: (value: string) => void;
  onToggle: () => void;
}

export const FunctionArgumentField: FC<FunctionArgumentFieldProps> = ({
  parameter,
  value,
  picking,
  onFocus,
  onChange,
  onToggle,
}) => {
  const { token } = theme.useToken();
  return (
    <Flex align="center" gap="small" wrap>
      <Typography.Text>{parameter}</Typography.Text>
      <Flex
        align="center"
        gap="small"
        style={{ flex: `1 1 ${token.controlHeight * 8}px`, minWidth: 0 }}
      >
        <Input
          size="small"
          aria-label={parameter}
          value={value.startsWith('=') ? value : `=${value}`}
          onFocus={onFocus}
          onChange={(event) => onChange(event.target.value)}
        />
        <RangePickerTrigger
          aria-label={parameter}
          aria-pressed={picking}
          tabIndex={0}
          type={picking ? 'primary' : 'default'}
          title={T('selectARangeInTheSheet', 'Select a range in the sheet')}
          onClick={onToggle}
          onKeyDown={(event) => {
            if (event.key === 'Enter' || event.key === ' ') {
              event.preventDefault();
              onToggle();
            }
          }}
        />
      </Flex>
    </Flex>
  );
};
