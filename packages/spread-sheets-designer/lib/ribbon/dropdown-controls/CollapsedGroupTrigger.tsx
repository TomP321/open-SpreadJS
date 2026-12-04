import { Button, Flex, Tooltip, theme } from 'antd';
import type { FC, MouseEvent } from 'react';
import { useDesigner } from '../../store.ts';
import { DesignerIcon } from '../../icons.tsx';
import type { IButtonGroup } from '../../types.ts';
import { openRibbonMenu } from '../../app-helpers.ts';
import { DropdownCaption } from './DropdownCaption.tsx';

export interface CollapsedGroupTriggerProps {
  group: IButtonGroup;
  commandId: string;
  metrics: { width: number; height: number; twoLine?: boolean };
  menuKey: string;
  shown: string;
}

export const CollapsedGroupTrigger: FC<CollapsedGroupTriggerProps> = ({ group, commandId, metrics, menuKey, shown }) => {
  const designer = useDesigner();
  const { token } = theme.useToken();
  const selected = designer.openMenu?.command === menuKey;
  const handleOpen = (event: MouseEvent): void => {
    event.stopPropagation();
    const owner = event.currentTarget.closest<HTMLElement>('.gc-designer-ribbon-list');
    const host = owner?.closest<HTMLElement>('.gcd-ribbon-group');
    if (!owner || !host) return;
    const rect = host.getBoundingClientRect();
    openRibbonMenu(designer, menuKey, new DOMRect(rect.left + 1, rect.top + metrics.height + 5, rect.width, 0), owner);
  };
  return (
    <div className="gcd-ribbon-group" aria-label={shown} style={{ width: metrics.width, flex: `0 0 ${metrics.width}px` }}>
      <Tooltip title={shown} placement="bottom" zIndex={10001}>
        <Flex className="gc-designer-ribbon-list gc-designer-ribbon-list-large"
          style={{ width: metrics.width - 3, minWidth: metrics.width - 3, maxWidth: metrics.width - 3, height: metrics.height }}
          data-buttontype="dropdown" data-command={commandId} aria-label={shown}
          role="group"
          onClick={handleOpen}>
          <Button className="ribbon-split-btn" size="small" color="default" variant={selected ? 'filled' : 'text'}
            aria-label={shown} tabIndex={-1} onClick={handleOpen}>
            <DesignerIcon className={group.thumbnailClass} size={token.controlHeightSM} />
          </Button>
          <Button className="dropdown-btn" size="small" color="default" variant={selected ? 'filled' : 'text'}
            role="button" aria-haspopup="true" aria-expanded={selected} aria-label={shown} aria-disabled="false" tabIndex={-1}
            style={{ height: 'auto', minWidth: 0, paddingInline: token.paddingXXS }} onClick={handleOpen}>
            <DropdownCaption text={shown} vertical />
          </Button>
        </Flex>
      </Tooltip>
    </div>
  );
};
