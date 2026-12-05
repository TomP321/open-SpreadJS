import type { FC } from 'react';
import type { ICommandGroup, ICommand } from '../../types.ts';
import { RibbonCommandMenu } from '../menu-controls/RibbonCommandMenu.tsx';

interface MenuListProps {
  node?: ICommandGroup | string;
  command?: ICommand;
  textOnly?: boolean;
}

export const MenuList: FC<MenuListProps> = ({
  node,
  command,
  textOnly = false,
}) => {
  const nodes =
    typeof node === 'object'
      ? [...(node.children ?? []), ...(node.commands ?? [])]
      : (command?.subCommands ?? []);
  return <RibbonCommandMenu nodes={nodes} textOnly={textOnly} />;
};
