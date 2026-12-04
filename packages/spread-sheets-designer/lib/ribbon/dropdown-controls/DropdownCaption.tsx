import { Flex, Typography, theme } from 'antd';
import type { FC } from 'react';

export interface DropdownCaptionProps {
  text?: string;
  vertical?: boolean;
}

export const DropdownCaption: FC<DropdownCaptionProps> = ({ text, vertical }) => {
  const { token } = theme.useToken();
  return (
    <Flex vertical={vertical} align="center" gap={token.paddingXXS} style={{ minWidth: 0, maxWidth: '100%' }}>
      {text && <Typography.Text style={{
        fontSize: token.fontSizeSM, lineHeight: token.lineHeightSM,
        whiteSpace: vertical ? 'normal' : 'nowrap',
        overflowWrap: 'anywhere', textAlign: 'center', overflow: 'hidden',
        display: '-webkit-box', WebkitBoxOrient: 'vertical', WebkitLineClamp: 2,
      }} ellipsis={!vertical}>{text}</Typography.Text>}
      <span aria-hidden="true">▾</span>
    </Flex>
  );
};
