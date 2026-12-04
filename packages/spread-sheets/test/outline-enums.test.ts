import { expect, it } from 'vitest';
import { GC } from '../lib/main.ts';

it('uses OutlineDirection to place the collapse flag before or after grouped rows and OutlineState to expand them', () => {
  const { Worksheet, Outlines } = GC.Spread.Sheets;
  const { OutlineDirection, OutlineState } = Outlines;
  const sheet = new Worksheet('Outline');
  const outline = sheet.rowOutlines;
  expect(outline).toBeInstanceOf(Outlines.Outline);
  expect(outline.direction()).toBe(OutlineDirection.forward);
  outline.direction(OutlineDirection.backward);
  outline.group(2, 4);
  outline.setCollapsed(2, true);
  expect(outline.getCollapsed(1)).toBe(true);
  expect(outline.getCollapsed(6)).toBe(false);
  expect(sheet.getRowVisible(3)).toBe(false);
  const group = outline.find(2, 0);
  if (!group) throw new Error('Expected a group at row 2');
  expect(group.state()).toBe(OutlineState.collapsed);
  group.state(OutlineState.expanded);
  expect(sheet.getRowVisible(3)).toBe(true);
  expect(outline.find(2, 0)?.state()).toBe(OutlineState.expanded);
  outline.direction(OutlineDirection.forward);
  outline.setCollapsed(2, true);
  expect(outline.getCollapsed(6)).toBe(true);
});
