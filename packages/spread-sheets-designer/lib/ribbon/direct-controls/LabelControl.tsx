import { Flex, Tooltip, Typography, theme } from 'antd';
import type { FC } from 'react';
import { DesignerIcon } from '../../icons.tsx';

export interface LabelControlProps {
  name: string;
  text: string;
  title: string;
  icon?: string;
  width?: number;
}

export const LabelControl: FC<LabelControlProps> = ({ name, text, title, icon, width }) => {
  const { token } = theme.useToken();
  return (
    <Tooltip title={title} trigger={['hover', 'focus']} zIndex={10001}>
      <Flex
        align="center"
        gap={token.paddingXXS}
        data-command={`ribbon.${name}`}
        aria-label={title}
        className="gc-designer-ribbon-label"
        style={{ minWidth: width, flexShrink: 0 }}
      >
        {icon && <DesignerIcon className={icon} size={token.fontSizeLG} />}
        <Typography.Text style={{ fontSize: token.fontSizeSM }}>{text}</Typography.Text>
      </Flex>
    </Tooltip>
  );
};
