import { Flex } from 'antd';
import { Tooltip } from '../../native-tooltip.tsx';
import type { FC } from 'react';
import { DesignerIcon } from '../../icons.tsx';
import { RIBBON_ICON } from '../shell/icon-sizes.ts';

export interface LabelControlProps {
  name: string;
  text: string;
  title: string;
  icon?: string;
  width?: number;
}

export const LabelControl: FC<LabelControlProps> = ({
  name,
  text,
  title,
  icon,
  width,
}) => {
  return (
    <Tooltip title={title} trigger={['hover', 'focus']} zIndex={10001}>
      <Flex
        align="center"
        data-command={`ribbon.${name}`}
        aria-label={title}
        className={`gc-designer-ribbon-label${icon ? ' gc-designer-ribbon-label-icon' : ''}`}
        style={{ minWidth: width, flexShrink: 0 }}
      >
        {icon && (
          <span className="gc-designer-ribbon-icon gc-designer-ribbon-label-glyph">
            <DesignerIcon className={icon} size={RIBBON_ICON} />
          </span>
        )}
        <span className="gc-designer-ribbon-text">{text}</span>
      </Flex>
    </Tooltip>
  );
};
