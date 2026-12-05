import type { IButtonGroup, ICommand, ICommandGroup } from '../types.ts';

export type Spec = Omit<ICommand, 'commandName'>;

/* Builder shorthand mirroring config.ts / pivot-ribbon.ts. */
export const dir = (
  direction: string,
  children: (ICommandGroup | string)[],
  className?: string,
): ICommandGroup => ({
  direction,
  children,
  ...(className ? { className } : {}),
});
export const dropdown = (
  command: string,
  children: (ICommandGroup | string)[],
  extra: Partial<ICommandGroup> = {},
): ICommandGroup => ({ command, type: 'dropdown', children, ...extra });
export const sep = (): ICommandGroup => ({ type: 'separator' });
export const g = (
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

export const r = (path: string): string => `\${res.${path}}`;
export const c = (command: string): string => command;
