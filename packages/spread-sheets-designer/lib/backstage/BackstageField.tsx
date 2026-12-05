import { Flex, Input, Typography } from 'antd';
import type { FC } from 'react';

interface BackstageFieldProps {
  caption: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
}

export const BackstageField: FC<BackstageFieldProps> = ({
  caption,
  value,
  onChange,
  placeholder,
}) => (
  <Flex vertical gap="small">
    <Typography.Text>{caption}</Typography.Text>
    <Input
      aria-label={caption}
      value={value}
      placeholder={placeholder}
      onChange={(event) => onChange(event.target.value)}
    />
  </Flex>
);
