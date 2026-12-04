import { Button, Flex, Tooltip, theme } from 'antd';
import type { FC } from 'react';
import { useDesigner } from '../../store.ts';
import { openRibbonMenu, resource } from '../../app-helpers.ts';

export const ShapeStylesMoreSpinner: FC = () => {
  const designer = useDesigner();
  const { token } = theme.useToken();
  const title = resource(designer, '${res.ribbon.commands.shapeStylesMore}') || 'Shape Styles';
  return (
    <Tooltip title={title} zIndex={10001}>
      <Button type="text" size="small" aria-label={title} aria-haspopup="true"
        aria-expanded={designer.openMenu?.command === 'shapeStylesMore'}
        tabIndex={-1} data-buttontype="dropdown" data-command="ribbon.shapeStylesMore"
        style={{ height: token.controlHeightLG, minWidth: 0, paddingInline: token.paddingXXS }}
        onClick={event => {
          event.stopPropagation();
          const owner = event.currentTarget;
          const rect = owner.getBoundingClientRect();
          openRibbonMenu(designer, 'shapeStylesMore', new DOMRect(rect.left, rect.bottom, 0, 0), owner);
        }}>
        <Flex vertical aria-hidden="true"><span>▴</span><span>▾</span></Flex>
      </Button>
    </Tooltip>
  );
};
