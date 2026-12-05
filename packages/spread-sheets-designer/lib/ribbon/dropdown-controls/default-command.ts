import type { ICommand, ICommandGroup } from '../../types.ts';

const directCommands = new Set([
  'pasteAll',
  'formatPainter',
  'focusCell',
  'insertPivotTable',
  'insertTable',
  'editingAutoSum',
  'formulaAutoSum',
  'dataValidation',
  'templateDesignMode',
  'editingFillDown',
  'bringShapeForwardGroup',
  'sendShapeBackwardGroup',
]);

/** A null result means the main half opens the list, rather than executing a command. */
export function dropdownDefaultCommand(
  name: string,
  command: ICommand | undefined,
  big: boolean,
  node?: ICommandGroup,
): string | null {
  if (directCommands.has(name)) return name;
  switch (name) {
    case 'border':
      return 'bottomBorder';
    case 'mergeCenter':
      return 'mergeCenterButton';
    case 'clear':
      return 'clearAll';
    default:
      if (
        command?.type === 'dropdown' ||
        big ||
        node?.children ||
        node?.commands ||
        name === 'editingSortFilter' ||
        name === 'editingFind' ||
        name === 'orientationList'
      )
        return null;
      return name;
  }
}
