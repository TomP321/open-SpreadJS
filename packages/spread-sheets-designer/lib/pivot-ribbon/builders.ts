import type { ICommand, ICommandGroup, IButtonGroup } from '../types.ts';

export const rc = (key: string): string => `\${res.ribbon.commands.${key}}`;

export type Spec = Omit<ICommand, 'commandName'>;

/* Builder shorthand mirroring config.ts (kept local: config imports this file). */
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
