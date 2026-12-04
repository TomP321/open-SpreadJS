import { Button, Divider, Flex, theme } from 'antd';
import type { FC } from 'react';
import { useDesigner } from '../../store.ts';
import { commandOf, resource } from '../../app-helpers.ts';
import { localizedText, resolveText } from '../../resolve.ts';
import { DesignerIcon } from '../../icons.tsx';
import { formatList } from '../../commands/actions.ts';
import { sparklineWeightItems } from '../../contextual-actions.ts';
import type { CommandState, IListGroupItemData } from '../../types.ts';

interface ComboOptionProps {
  entry: IListGroupItemData;
  command: string;
  simple: boolean;
  state: CommandState;
}

const ComboOption: FC<ComboOptionProps> = ({ entry, command, simple, state }) => {
  const designer = useDesigner();
  const { token } = theme.useToken();
  const value = entry.value ?? entry.text;
  const selected = String(state.value ?? '') === String(value)
    || String(state.value ?? '') === String(entry.text)
    || (command === 'ribbonNumberFormat' && String(state.text ?? '') === String(entry.text));
  const icon = entry.iconClass || (command === 'calculationOptionsPanel' && selected ? 'context-check-green' : undefined);
  return (
    <Button block variant={selected ? 'filled' : 'text'} color="default"
      role={simple ? 'option' : 'menuitem'} aria-selected={simple ? selected : undefined}
      icon={!simple && icon ? <DesignerIcon className={icon} size={token.fontSizeLG} /> : undefined}
      style={{ justifyContent: 'flex-start' }}
      onClick={() => {
        designer.executeCommand(command, command, value);
        designer.openMenu = null;
        designer.invalidate();
      }}>
      {resource(designer, String(entry.text ?? value))}
    </Button>
  );
};

interface ComboMenuProps {
  command: string;
}

export const ComboMenu: FC<ComboMenuProps> = ({ command }) => {
  const designer = useDesigner();
  const { token } = theme.useToken();
  const item = commandOf(designer, command);
  const state = designer.getCommandState(command);
  const list = ((command === 'sparklineWeight' ? sparklineWeightItems : item?.dropdownList)
    ?? (command === 'ribbonNumberFormat' ? formatList : [])).map((entry) => entry.text == null ? entry : {
    ...entry,
    text: resolveText(localizedText(designer.resources, entry.text, 'dialogs'), designer.resources),
  });
  const simple = ['fontFamily', 'fontSize', 'fitPageWidth', 'fitPageTall'].includes(command);
  return (
    <Flex vertical role={simple ? 'listbox' : 'group'} gap={token.paddingXXS}
      aria-label={resource(designer, item?.title ?? command)} style={{ padding: token.paddingXXS, maxHeight: token.controlHeight * 12, overflowY: 'auto' }}>
      {list.map((entry, index) => <ComboOption key={index} entry={entry} command={command} simple={simple} state={state} />)}
      {command === 'ribbonNumberFormat' && <>
        <Divider style={{ marginBlock: token.marginXXS }} />
        <Button block type="text" role="menuitem" style={{ justifyContent: 'flex-start' }}
          onClick={() => {
            designer.openMenu = null;
            designer.showFormatCells('number');
          }}>
          {resource(designer, '${res.ribbon.home.moreNumberFormat}') || 'More Number Formats...'}
        </Button>
      </>}
    </Flex>
  );
};
