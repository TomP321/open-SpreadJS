import { Button, Divider, Flex, theme } from 'antd';
import type { FC } from 'react';
import { useDesigner } from '../../store.ts';
import { commandOf, resource } from '../../app-helpers.ts';
import { localizedText, resolveText } from '../../resolve.ts';
import { DesignerIcon } from '../../icons.tsx';
import { formatList } from '../../commands/actions.ts';
import { sparklineWeightItems } from '../../contextual-actions.ts';
import type { CommandState, IListGroupItemData } from '../../types.ts';
import { RIBBON_ICON } from '../shell/icon-sizes.ts';

interface ComboOptionProps {
  entry: IListGroupItemData;
  command: string;
  simple: boolean;
  state: CommandState;
}

const ComboOption: FC<ComboOptionProps> = ({
  entry,
  command,
  simple,
  state,
}) => {
  const designer = useDesigner();
  const { token } = theme.useToken();
  const value = entry.value ?? entry.text;
  const selected =
    String(state.value ?? '') === String(value) ||
    String(state.value ?? '') === String(entry.text) ||
    (command === 'ribbonNumberFormat' &&
      String(state.text ?? '') === String(entry.text));
  const icon =
    entry.iconClass ||
    (command === 'calculationOptionsPanel' && selected
      ? 'context-check-green'
      : undefined);
  return (
    <Button
      block
      variant={selected ? 'filled' : 'text'}
      color="default"
      role={simple ? 'option' : 'menuitem'}
      aria-selected={simple ? selected : undefined}
      className={
        simple ? 'os-combo-option os-combo-option-simple' : 'os-combo-option'
      }
      icon={
        !simple && icon ? (
          <DesignerIcon
            className={icon}
            size={Math.max(RIBBON_ICON, token.fontSizeLG)}
          />
        ) : undefined
      }
      onClick={() => {
        designer.executeCommand(command, command, value);
        designer.openMenu = null;
        designer.invalidate();
      }}
    >
      {resource(designer, String(entry.text ?? value))}
    </Button>
  );
};

interface ComboMenuProps {
  command: string;
}

export const ComboMenu: FC<ComboMenuProps> = ({ command }) => {
  const designer = useDesigner();
  const item = commandOf(designer, command);
  const state = designer.getCommandState(command);
  const list = (
    (command === 'sparklineWeight'
      ? sparklineWeightItems
      : item?.dropdownList) ??
    (command === 'ribbonNumberFormat' ? formatList : [])
  ).map((entry) =>
    entry.text == null
      ? entry
      : {
          ...entry,
          text: resolveText(
            localizedText(designer.resources, entry.text, 'dialogs'),
            designer.resources,
          ),
        },
  );
  const simple = [
    'fontFamily',
    'fontSize',
    'fitPageWidth',
    'fitPageTall',
  ].includes(command);
  return (
    <Flex
      vertical
      role={simple ? 'listbox' : 'group'}
      className={
        simple ? 'os-combo-menu os-combo-menu-simple' : 'os-combo-menu'
      }
      aria-label={resource(designer, item?.title ?? command)}
      style={{ overflowY: 'auto' }}
    >
      {list.map((entry, index) => (
        <ComboOption
          key={index}
          entry={entry}
          command={command}
          simple={simple}
          state={state}
        />
      ))}
      {command === 'ribbonNumberFormat' && (
        <>
          <Divider className="os-cf-divider" />
          <Button
            block
            type="text"
            role="menuitem"
            className="os-combo-option os-combo-more"
            onClick={() => {
              designer.openMenu = null;
              designer.showFormatCells('number');
            }}
          >
            {resource(designer, '${res.ribbon.home.moreNumberFormat}') ||
              'More Number Formats...'}
          </Button>
        </>
      )}
    </Flex>
  );
};
