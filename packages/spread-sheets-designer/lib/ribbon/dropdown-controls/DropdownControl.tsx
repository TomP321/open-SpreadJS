import { Button, Flex } from 'antd';
import { Tooltip } from '../../native-tooltip.tsx';
import { useContext, type FC, type MouseEvent } from 'react';
import { useDesigner } from '../../store.ts';
import type { ICommandGroup } from '../../types.ts';
import {
  commandOf,
  commandTitle,
  currentRibbon,
  isBig,
  openRibbonMenu,
  resource,
} from '../../app-helpers.ts';
import { DesignerIcon } from '../../icons.tsx';
import { isChartPreviewGallery } from '../chart-galleries.tsx';
import { GroupFlyoutContext } from './group-flyout-context.ts';
import { isTrialLargeSplit } from './large-split-commands.ts';
import { dropdownDefaultCommand } from './default-command.ts';
import { DropdownCaption } from './DropdownCaption.tsx';
import { RIBBON_ICON, RIBBON_ICON_LARGE } from '../shell/icon-sizes.ts';

export interface DropdownControlProps {
  name: string;
  node?: ICommandGroup;
}

const historyOwners: Record<string, string | undefined> = {
  undoList: 'undo',
  redoList: 'redo',
};
const labeledCommands = new Set([
  'group',
  'ungroup',
  'clearSparkline',
  'editingAutoSum',
  'editingFillDown',
  'clear',
]);

export const DropdownControl: FC<DropdownControlProps> = ({ name, node }) => {
  const designer = useDesigner();
  const inGroupFlyout = useContext(GroupFlyoutContext);
  const command = commandOf(designer, name);
  const state = designer.getCommandState(name);
  const big =
    isBig(designer, command) && currentRibbon(designer).ribbonHeight >= 115;
  const text = command?.text ? resource(designer, command.text) : '';
  const title = commandTitle(designer, command, name) || name;
  // A command that carries a description (`tip`) instead of a title shows it as the tooltip; its accessible name stays the caption.
  const tooltip =
    !command?.title && command?.tip ? resource(designer, command.tip) : title;
  // The undo/redo history carets dim with their main button, although their API state stays enabled.
  const historyOwner = historyOwners[name];
  const disabled =
    state.enabled === false ||
    (historyOwner !== undefined &&
      designer.getCommandState(historyOwner).enabled === false);
  const expanded = designer.openMenu?.command === name;
  const overflow = !command?.iconClass && !text && name !== 'pasteAll';
  const showText =
    !!text &&
    (inGroupFlyout ||
      labeledCommands.has(name) ||
      node?.command === 'mergeCenter' ||
      currentRibbon(designer).ribbonHeight < 115);
  const handleOpen = (event: MouseEvent): void => {
    event.stopPropagation();
    if (disabled) return;
    const owner = event.currentTarget.closest<HTMLElement>(
      '.gc-designer-ribbon-list',
    );
    if (owner)
      openRibbonMenu(
        designer,
        name,
        owner.getBoundingClientRect(),
        owner,
        inGroupFlyout,
      );
  };
  const handleMain = (event: MouseEvent): void => {
    event.stopPropagation();
    if (disabled) return;
    const action = dropdownDefaultCommand(name, command, big, node);
    if (action === null) handleOpen(event);
    else {
      designer.executeCommand(action, name);
      designer.invalidate();
    }
  };
  const classes = [
    'gc-designer-ribbon-list',
    big && !overflow
      ? 'gc-designer-ribbon-list-large'
      : 'gc-designer-ribbon-list-horizontal',
    overflow && 'gc-designer-ribbon-list-overflow',
    disabled && 'gc-designer-ribbon-list-disabled',
    (big ? isTrialLargeSplit(name) : showText || name === 'border') &&
      'gc-designer-ribbon-list-split',
    name === 'pasteAll' && 'gc-designer-ribbon-paste-dropdown',
    name === 'sparklineGallery' && 'sparklineGallery-dropdown-container',
    !big && isChartPreviewGallery(name) && 'gc-designer-large-icon',
  ]
    .filter(Boolean)
    .join(' ');
  const icon = (
    <DesignerIcon
      className={command?.iconClass}
      size={big ? RIBBON_ICON_LARGE : RIBBON_ICON}
    />
  );
  return (
    <Tooltip
      title={tooltip}
      placement="bottom"
      zIndex={10001}
      open={expanded ? false : undefined}
    >
      <Flex
        className={classes}
        data-buttontype="dropdown"
        data-command={`ribbon.${name}`}
        role="group"
        aria-label={title}
        onClick={handleOpen}
      >
        {!overflow && (
          <Button
            className="ribbon-split-btn gc-designer-ribbon-list-hover-item"
            size="small"
            type="text"
            aria-label={title}
            disabled={disabled}
            tabIndex={-1}
            onClick={handleMain}
          >
            {icon}
            {!big && showText && (
              <span className="gc-designer-ribbon-text">{text}</span>
            )}
          </Button>
        )}
        <Button
          className="dropdown-btn gc-designer-ribbon-list-hover-item"
          size="small"
          color="default"
          variant={expanded ? 'filled' : 'text'}
          role="button"
          aria-haspopup="true"
          aria-expanded={expanded}
          aria-label={title}
          disabled={disabled}
          tabIndex={-1}
          onClick={handleOpen}
        >
          <DropdownCaption text={big ? text : undefined} vertical={big} />
        </Button>
      </Flex>
    </Tooltip>
  );
};
