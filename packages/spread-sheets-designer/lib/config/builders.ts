import type { IButtonGroup, ICommandGroup } from '../types.ts';

export const commandId = (command: string): string => command;
export const directionGroup = (
  direction: string,
  children: (ICommandGroup | string)[],
): ICommandGroup => ({ direction, children });
export const dropdown = (
  command: string,
  children: (ICommandGroup | string)[],
  extra: Partial<ICommandGroup> = {},
): ICommandGroup => ({ command, type: 'dropdown', children, ...extra });
export const group = (
  command: string | { commandName: string },
  children: (ICommandGroup | string)[],
  extra: Partial<ICommandGroup> = {},
): ICommandGroup => ({ command, type: 'group', children, ...extra });
export const buttonGroup = (
  label: string,
  thumbnailClass: string,
  commandGroup: ICommandGroup,
  extra: Partial<IButtonGroup> = {},
): IButtonGroup => ({
  label,
  thumbnailClass,
  thumbnailGroupId: thumbnailClass,
  commandGroup,
  ...extra,
});
