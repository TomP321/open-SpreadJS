import { Button, Flex } from 'antd';
import { Tooltip } from '../../native-tooltip.tsx';
import type { FC, MouseEvent } from 'react';
import { useDesigner } from '../../store.ts';
import { DesignerIcon } from '../../icons.tsx';
import type { IButtonGroup } from '../../types.ts';
import { openRibbonMenu } from '../../app-helpers.ts';
import { RIBBON_ICON_LARGE } from '../shell/icon-sizes.ts';

export interface CollapsedGroupTriggerProps {
  group: IButtonGroup;
  commandId: string;
  metrics: { width: number; height: number; twoLine?: boolean };
  menuKey: string;
  shown: string;
}

export const CollapsedGroupTrigger: FC<CollapsedGroupTriggerProps> = ({
  group,
  commandId,
  metrics,
  menuKey,
  shown,
}) => {
  const designer = useDesigner();
  const selected = designer.openMenu?.command === menuKey;
  const handleOpen = (event: MouseEvent): void => {
    event.stopPropagation();
    const owner = event.currentTarget.closest<HTMLElement>(
      '.gc-designer-ribbon-list',
    );
    const host = owner?.closest<HTMLElement>('.gcd-ribbon-group');
    if (!owner || !host) return;
    const rect = host.getBoundingClientRect();
    openRibbonMenu(
      designer,
      menuKey,
      new DOMRect(rect.left + 1, rect.top + metrics.height + 5, rect.width, 0),
      owner,
    );
  };
  return (
    <div
      className="gcd-ribbon-group"
      aria-label={shown}
      style={{ width: metrics.width, flex: `0 0 ${metrics.width}px` }}
    >
      <Tooltip title={shown} placement="bottom" zIndex={10001}>
        <Flex
          className="gc-designer-ribbon-list gc-designer-ribbon-list-large"
          style={{
            width: metrics.width - 3,
            minWidth: metrics.width - 3,
            maxWidth: metrics.width - 3,
            height: metrics.height,
          }}
          data-buttontype="dropdown"
          data-command={commandId}
          aria-label={shown}
          role="group"
          aria-disabled="true"
          onClick={handleOpen}
        >
          <Button
            className="ribbon-split-btn"
            size="small"
            color="default"
            variant={selected ? 'filled' : 'text'}
            aria-label={shown}
            tabIndex={-1}
            onClick={handleOpen}
          >
            <DesignerIcon
              className={group.thumbnailClass}
              size={RIBBON_ICON_LARGE}
            />
          </Button>
          <Button
            className="dropdown-btn"
            size="small"
            color="default"
            variant={selected ? 'filled' : 'text'}
            role="button"
            aria-haspopup="true"
            aria-expanded={selected}
            aria-label={shown}
            aria-disabled="false"
            tabIndex={-1}
            onClick={handleOpen}
          >
            <span className="gc-designer-ribbon-text">{shown}</span>
            <span
              className="gc-designer-ribbon-big-triangle ribbon-button-thumbnail-group-icon"
              aria-hidden="true"
            />
          </Button>
        </Flex>
      </Tooltip>
    </div>
  );
};
