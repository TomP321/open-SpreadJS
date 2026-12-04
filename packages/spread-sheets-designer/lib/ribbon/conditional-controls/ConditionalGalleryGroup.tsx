import { Flex, Typography, theme } from 'antd';
import type { FC, ReactNode } from 'react';

interface ConditionalGalleryGroupProps {
  title: string;
  columns: number;
  previewWidth: number;
  children: ReactNode;
}

export const ConditionalGalleryGroup: FC<ConditionalGalleryGroupProps> = ({ title, columns, previewWidth, children }) => {
  const { token } = theme.useToken();
  const tileWidth = previewWidth + 2 * (token.paddingXXS + token.lineWidth);
  return (
    <Flex vertical gap="small" role="group" aria-label={title}>
      <Typography.Text strong>{title}</Typography.Text>
      <Flex wrap gap={token.paddingXXS}
        style={{ width: tileWidth * columns + token.paddingXXS * (columns - 1), maxWidth: '100%' }}>
        {children}
      </Flex>
    </Flex>
  );
};
