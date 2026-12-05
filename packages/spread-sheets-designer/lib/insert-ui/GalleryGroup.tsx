import { Flex, Typography, theme } from 'antd';
import type { CSSProperties, FC, ReactNode } from 'react';

interface GalleryGroupProps {
  title: string;
  children: ReactNode;
}

export const GalleryGroup: FC<GalleryGroupProps> = ({ title, children }) => {
  const { token } = theme.useToken();
  const style: CSSProperties & { '--designer-font': string } = {
    '--designer-font': token.fontFamily,
    fontFamily: token.fontFamily,
    fontSize: token.fontSize,
    lineHeight: token.lineHeight,
    color: token.colorText,
  };
  return (
    <Flex vertical role="group" aria-label={title} gap="small" style={style}>
      <Typography.Text strong>{title}</Typography.Text>
      <Flex wrap="wrap" gap="small">
        {children}
      </Flex>
    </Flex>
  );
};
