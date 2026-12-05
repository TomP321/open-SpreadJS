import { describe, expect, it, vi } from 'vitest';
import { theme } from 'antd';
import { contextAntItems } from '../lib/context-menu-render.tsx';
import type { ContextMenuEntry } from '../lib/context-menu-model.ts';

const token = theme.getDesignToken();
const noop = (): void => undefined;
const render = (entries: ContextMenuEntry[]) =>
  contextAntItems(entries, (text) => text, noop, noop, noop, token);

describe('contextAntItems', () => {
  const paste: ContextMenuEntry = {
    key: 'contextMenu.pasteOptions',
    label: 'Paste Options:',
    pasteGroup: true,
    children: ['pasteAll', 'pasteValues'].map((id) => ({
      key: `contextMenu.pasteOptions.${id}`,
      label: id,
      icon: 'context-paste-all',
      action: vi.fn(),
    })),
  };

  it('turns the Paste Options row into one titled group of icon buttons that keep their commands and names', () => {
    const [group] = render([paste]) as unknown as {
      type: string;
      className: string;
      children: Record<string, unknown>[];
    }[];
    expect(group.type).toBe('group');
    expect(group.className).toBe('os-context-paste');
    expect(group.children.map((child) => child['data-paste'])).toEqual([
      'pasteAll',
      'pasteValues',
    ]);
    expect(group.children.map((child) => child['aria-label'])).toEqual([
      'pasteAll',
      'pasteValues',
    ]);
    expect(group.children.map((child) => child.title)).toEqual([
      'pasteAll',
      'pasteValues',
    ]);
  });

  it('gives submenu rows and leaf rows the same caption hook', () => {
    const items = render([
      {
        key: 'a',
        label: 'Sort',
        children: [{ key: 'a.b', label: 'Sort A to Z' }],
      },
      { key: 'c', label: 'Filter' },
    ]) as unknown as { className: string }[];
    expect(items.map((item) => item.className)).toEqual([
      'gc-designer-context-item',
      'gc-designer-context-item',
    ]);
  });
});
