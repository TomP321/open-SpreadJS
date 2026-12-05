import type { DesignerApi as Designer } from '../designer-api.ts';
import type { ICommand } from '../types.ts';
import { resolveText } from '../resolve.ts';

export const resource = (designer: Designer, value: unknown): string =>
  resolveText(value, designer.resources);
export function commandOf(
  designer: Designer,
  name: string,
): ICommand | undefined {
  // A named getCommand lookup returns a single command; the public signature also allows the map.
  return designer.getCommand(name) as ICommand | undefined;
}
export function commandText(
  designer: Designer,
  command: ICommand | undefined,
  fallback = '',
): string {
  if (!command) return fallback;
  const raw = command.text || command.title || fallback;
  return resource(designer, raw);
}
export function commandTitle(
  designer: Designer,
  command: ICommand | undefined,
  fallback = '',
): string {
  if (!command) return fallback;
  return resource(designer, command.title || command.text || fallback);
}
export function isBig(
  designer: Designer,
  command: ICommand | undefined,
): boolean {
  if (!command) return false;
  if (typeof command.bigButton === 'boolean') return command.bigButton;
  if (typeof command.bigButton === 'string')
    return command.bigButton.includes('ribbonHeight>toolbarHeight');
  return false;
}
