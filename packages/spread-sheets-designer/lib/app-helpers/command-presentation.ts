import type { DesignerApi as Designer } from '../designer-api.ts';
import type { ICommand } from '../types.ts';
import { resolveText } from '../resolve.ts';

export const resource = (d: Designer, value: unknown): string => resolveText(value, d.resources);
export function commandOf(d: Designer, name: string): ICommand | undefined {
  return d.getCommand(name) as ICommand | undefined;
}
export function commandText(d: Designer, command: ICommand | undefined, fallback = ''): string {
  if (!command) return fallback;
  const raw = command.text || command.title || fallback;
  return resource(d, raw);
}
export function commandTitle(d: Designer, command: ICommand | undefined, fallback = ''): string {
  if (!command) return fallback;
  return resource(d, command.title || command.text || fallback);
}
export function isBig(d: Designer, command: ICommand | undefined): boolean {
  if (!command) return false;
  if (typeof command.bigButton === 'boolean') return command.bigButton;
  if (typeof command.bigButton === 'string') return command.bigButton.includes('ribbonHeight>toolbarHeight');
  return false;
}
