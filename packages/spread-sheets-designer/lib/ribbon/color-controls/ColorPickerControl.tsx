import { Button, Flex, theme } from 'antd';
import { Tooltip } from '../../native-tooltip.tsx';
import type { FC } from 'react';
import { useDesigner } from '../../store.ts';
import { openRibbonMenu, resource } from '../../app-helpers.ts';
import { DesignerIcon } from '../../icons.tsx';
import type { CommandState, ICommand } from '../../types.ts';
import { ColorSwatch } from './ColorSwatch.tsx';
import { RIBBON_ICON } from '../shell/icon-sizes.ts';

export interface ColorPickerControlProps {
  name: string;
  command: ICommand;
  state: CommandState;
  title: string;
  disabled: boolean;
}

export const ColorPickerControl: FC<ColorPickerControlProps> = ({
  name,
  command,
  state,
  title,
  disabled,
}) => {
  const designer = useDesigner();
  const { token } = theme.useToken();
  const color = String(
    state.color ?? (name === 'backColor' ? 'transparent' : '#000000'),
  );
  const label =
    command.maxWidth && command.text ? resource(designer, command.text) : '';
  const expanded = designer.openMenu?.command === name;
  return (
    <Tooltip
      title={title}
      placement="bottom"
      zIndex={10001}
      open={expanded ? false : undefined}
    >
      <Flex
        role="combobox"
        aria-label={title}
        aria-expanded={expanded}
        aria-disabled={disabled || undefined}
        tabIndex={-1}
        data-command={`ribbon.${name}`}
        style={{ flexShrink: 0, width: command.maxWidth }}
      >
        <Button
          size="small"
          block
          type="text"
          aria-label={title}
          aria-haspopup="menu"
          aria-expanded={expanded}
          disabled={disabled}
          tabIndex={-1}
          className="gc-designer-color-picker-button"
          onClick={(event) => {
            // Anchor the popup to the actual control, including inside group flyouts.
            openRibbonMenu(
              designer,
              name,
              event.currentTarget.getBoundingClientRect(),
              event.currentTarget,
            );
          }}
        >
          <Flex align="center" gap={token.paddingXXS} style={{ minWidth: 0 }}>
            <span className="gc-designer-color-picker-glyph">
              <DesignerIcon className={command.iconClass} size={RIBBON_ICON} />
              {!label && <ColorSwatch color={color} compact />}
            </span>
            {label && (
              <>
                <span className="gc-designer-ribbon-text">{label}</span>
                <ColorSwatch color={color} />
              </>
            )}
          </Flex>
        </Button>
      </Flex>
    </Tooltip>
  );
};
