import { Menu, theme } from 'antd';
import type { FC } from 'react';
import { useDesigner } from '../../store.ts';
import { commandOf, resource } from '../../app-helpers.ts';
import { DesignerIcon } from '../../icons.tsx';

const functionCategoryCommands = new Set([
  'formulaFinancial', 'logicalFormula', 'formulaText', 'formulaDateTime', 'formulaLookupReference', 'formulaMathTrig',
]);

interface ListDropdownMenuProps {
  command: string;
}

export const ListDropdownMenu: FC<ListDropdownMenuProps> = ({ command }) => {
  const designer = useDesigner();
  const { token } = theme.useToken();
  const state = designer.getCommandState(command);
  const list = commandOf(designer, command)?.dropdownList ?? [];
  const selectedKeys: string[] = [];
  const items = list.map((entry, index) => {
    const value = String(entry.value ?? entry.text ?? '');
    const key = String(index);
    const label = resource(designer, String(entry.text ?? value));
    if (String(state.value ?? '') === value) selectedKeys.push(key);
    return {
      key, label, 'aria-label': label,
      icon: entry.iconClass ? <DesignerIcon className={entry.iconClass} size={token.fontSizeLG} /> : undefined,
      onClick: () => {
        designer.openMenu = null;
        if (functionCategoryCommands.has(command)) designer.insertFunctionText(value);
        else if (command === 'moreFunctions') designer.showInsertFunction();
        else designer.executeCommand(command, command, entry.value ?? entry.text);
        designer.invalidate();
      },
    };
  });
  return <Menu mode="vertical" items={items} selectedKeys={selectedKeys}
    style={{ borderInlineEnd: 0 }} />;
};
