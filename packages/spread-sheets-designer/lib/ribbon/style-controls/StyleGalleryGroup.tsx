import { Flex, Typography } from 'antd';
import type { FC, ReactNode } from 'react';

interface StyleGalleryGroupProps {
  title: string;
  children: ReactNode;
}

export const StyleGalleryGroup: FC<StyleGalleryGroupProps> = ({ title, children }) => (
  <Flex vertical gap="small" role="group" aria-label={title}>
    <Typography.Text strong>{title}</Typography.Text>
    <Flex wrap gap="small">{children}</Flex>
  </Flex>
);
