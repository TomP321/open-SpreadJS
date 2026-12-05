import { expect, it } from 'vitest';
import { GC } from '../lib/main.ts';

it('registers and removes a command shortcut using the public Key enum', () => {
  const workbook = new GC.Spread.Sheets.Workbook();
  const manager = workbook.commandManager();
  const { Key } = GC.Spread.Commands;
  manager.register('customEnter', { execute: () => true }, Key.enter, true);
  expect(Key.enter).toBe(13);
  expect(manager.shortcuts.get('13:1:0:0:0')).toBe('customEnter');
  manager.setShortcutKey(undefined, Key.enter, true);
  expect(manager.shortcuts.has('13:1:0:0:0')).toBe(false);
});
