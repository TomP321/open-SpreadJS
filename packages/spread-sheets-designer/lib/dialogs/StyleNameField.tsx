import { Flex, Input, Typography, theme } from 'antd';
import type { FC } from 'react';
import { T } from './t.ts';

interface StyleNameFieldProps {
  inputId: string;
  value: string;
  onChange: (value: string) => void;
}

export const StyleNameField: FC<StyleNameFieldProps> = ({
  inputId,
  value,
  onChange,
}) => {
  const { token } = theme.useToken();
  return (
    <Flex align="center" gap="small" wrap className="gc-table-style-name">
      <Typography.Text>
        <label htmlFor={inputId}>{T('name2', 'Name:')}</label>
      </Typography.Text>
      <Input
        size="small"
        id={inputId}
        className="gc-table-style-name-input"
        style={{ flex: `1 1 ${token.controlHeight * 8}px`, minWidth: 0 }}
        value={value}
        onChange={(event) => onChange(event.target.value)}
      />
    </Flex>
  );
};
