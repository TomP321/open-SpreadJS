import type { DesignerApi } from '../../designer-api.ts';
import type { ICommandGroup } from '../../types.ts';
import {
  commandOf,
  commandText,
  commandTitle,
  resource,
} from '../../app-helpers.ts';
import { MENU_ONLY_ICON } from './menu-only-icons.ts';

export type MenuNode = ICommandGroup | string;
export interface RibbonMenuCommand {
  kind: 'command';
  key: string;
  name: string;
  title: string;
  text: string;
  icon?: string;
  disabled: boolean;
  checked: boolean;
  large: boolean;
  arrow: boolean;
  color: boolean;
  children: MenuNode[];
}
export type RibbonMenuEntry =
  | RibbonMenuCommand
  | { kind: 'divider'; key: string }
  | { kind: 'heading'; key: string; title: string };

const radioRows = new Set([
  'calculationOptionAutomatic',
  'calculationOptionPartial',
  'calculationOptionManual',
]);
const largeRows = new Set([
  'highlightCellsRules',
  'topBottomRules',
  'dataBar',
  'colorScalesList',
  'iconSetList',
  'cellType',
  'cellDropdowns',
]);

export function hasFlyout(entry: RibbonMenuCommand): boolean {
  return entry.color || entry.children.length > 0;
}

export function ribbonMenuEntries(
  designer: DesignerApi,
  nodes: MenuNode[],
  prefix = '',
): RibbonMenuEntry[] {
  return nodes.flatMap((node, index): RibbonMenuEntry[] => {
    const key = prefix + index;
    if (
      node === 'separator' ||
      (typeof node === 'object' && node.type === 'separator')
    )
      return [{ kind: 'divider', key }];
    if (typeof node === 'object' && typeof node.command === 'object') {
      return [
        {
          kind: 'heading',
          key,
          title: resource(
            designer,
            node.command.title ?? node.command.commandName ?? '',
          ),
        },
      ];
    }
    const nodeCommand = typeof node === 'string' ? node : node.command;
    const name = typeof nodeCommand === 'string' ? nodeCommand : undefined;
    if (!name) {
      if (typeof node === 'object')
        return ribbonMenuEntries(
          designer,
          node.children ?? node.commands ?? [],
          key + ':',
        );
      return [];
    }
    const command = commandOf(designer, name);
    const state = designer.getCommandState(name);
    if (state.visible === false) return [];
    const title = commandTitle(designer, command, name);
    const text =
      command?.text && !command.text.startsWith('=')
        ? commandText(designer, command) || title
        : title;
    const checkedIcon = state.checked ? 'context-check-green' : undefined;
    const icon = radioRows.has(name)
      ? checkedIcon
      : (MENU_ONLY_ICON[name] ?? command?.iconClass);
    const children =
      (typeof node === 'object'
        ? (node.children ?? node.commands)
        : command?.subCommands) ?? [];
    const color = command?.type === 'colorPicker';
    return [
      {
        kind: 'command',
        key,
        name,
        title,
        text,
        icon,
        children,
        color,
        disabled: state.enabled === false,
        checked: !!state.checked,
        arrow: color || children.length > 0 || command?.dropdownArrow === true,
        large:
          (largeRows.has(name) &&
            (color ||
              children.length > 0 ||
              command?.dropdownArrow === true)) ||
          name === 'orientationPortrait' ||
          name === 'orientationLandscape',
      },
    ];
  });
}

export function runRibbonMenuCommand(
  designer: DesignerApi,
  name: string,
): void {
  if (name === 'formatTableListContent' || name === 'cellStylesListContent') {
    if (designer.openMenu) {
      designer.openMenu = {
        ...designer.openMenu,
        command:
          name === 'formatTableListContent' ? 'formatTable2' : 'cellStyles',
      };
      designer.invalidate();
    }
    return;
  }
  designer.executeCommand(name, name);
  designer.openMenu = null;
  designer.invalidate();
}
