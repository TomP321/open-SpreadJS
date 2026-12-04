import { Flex, Typography } from 'antd';
import type { FC, ReactNode } from 'react';

interface ShapeFieldProps {
  label: string;
  children: ReactNode;
}

export const ShapeField: FC<ShapeFieldProps> = ({ label, children }) => (
  <Flex align="center" justify="space-between" wrap="wrap" gap="small">
    <Typography.Text>{label}</Typography.Text>
    {children}
  </Flex>
);
