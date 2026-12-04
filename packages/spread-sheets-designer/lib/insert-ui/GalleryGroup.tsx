import { Flex, Typography } from 'antd';
import type { FC, ReactNode } from 'react';

interface GalleryGroupProps {
  title: string;
  children: ReactNode;
}

export const GalleryGroup: FC<GalleryGroupProps> = ({ title, children }) => (
  <Flex vertical role="group" aria-label={title} gap="small">
    <Typography.Text strong>{title}</Typography.Text>
    <Flex wrap="wrap" gap="small">{children}</Flex>
  </Flex>
);
