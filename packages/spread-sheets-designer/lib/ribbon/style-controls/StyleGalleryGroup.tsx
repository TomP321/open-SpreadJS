import { Flex, Typography } from 'antd';
import type { FC, ReactNode } from 'react';

interface StyleGalleryGroupProps {
  title: string;
  children: ReactNode;
}

export const StyleGalleryGroup: FC<StyleGalleryGroupProps> = ({
  title,
  children,
}) => (
  <Flex
    vertical
    role="group"
    aria-label={title}
    className="os-gallery-group gc-designer-gallery-section"
  >
    <Typography.Text
      strong
      className="os-gallery-title gc-designer-gallery-title"
    >
      {title}
    </Typography.Text>
    <Flex wrap className="os-gallery-tiles">
      {children}
    </Flex>
  </Flex>
);
