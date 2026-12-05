// @vitest-environment jsdom
import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { DesignerContext } from '../lib/store.ts';
import type { DesignerApi, RibbonMenuState } from '../lib/designer-api.ts';
import type { CommandState } from '../lib/types.ts';
import { RibbonMenu } from '../lib/ribbon/menus.tsx';
import { DefaultConfig, resolveRibbon } from '../lib/config.ts';
import { englishResources } from '../lib/resources.ts';
import { resolveText } from '../lib/resolve.ts';

Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });

const groups = [
  [
    'pasteAll',
    'pasteFormulas',
    'pasteFormulasAndFormatting',
    'pasteFormulaAndNumberFormat',
    'pasteKeepSourceFormatting',
    'pasteNoBorders',
    'pasteColumnWidth',
    'pasteTranspose',
  ],
  [
    'pasteValues',
    'pasteValuesAndFormatting',
    'pasteValueAndNumberFormat',
    'pasteValueAndSourceFormat',
  ],
  ['pasteFormatting', 'pasteLink', 'pasteLinkedPicture'],
];
const titles = ['Paste', 'Paste Values', 'Other Paste Options'];

function fixture(host: HTMLElement) {
  const listeners = new Set<() => void>();
  let version = 0;
  const states: Record<string, CommandState> = {};
  const home = resolveRibbon(DefaultConfig).panels[0];
  return {
    host,
    resources: englishResources,
    states,
    getConfig: () => ({ ribbon: [home] }),
    activeTab: home.id,
    getCommand: (name: string) => DefaultConfig.commandMap?.[name],
    getCommandState: (name: string) => states[name] ?? {},
    openMenu: null as RibbonMenuState | null,
    _menuOwner: null as HTMLElement | null,
    _menuToggleClosedByPress: false,
    executeCommand: vi.fn(),
    subscribe: (listener: () => void) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    getVersion: () => version,
    invalidate: () => {
      version++;
      listeners.forEach((listener) => listener());
    },
  };
}

describe('Ant Design ribbon Paste gallery', () => {
  let host: HTMLDivElement;
  let root: ReturnType<typeof createRoot>;
  let designer: ReturnType<typeof fixture>;
  let nonce = 0;
  const show = (): void =>
    act(() => {
      designer.openMenu = {
        command: 'pasteAll',
        anchor: new DOMRect(10, 10, 36, 20),
        nonce: ++nonce,
        level: 0,
      };
      designer.invalidate();
    });
  const row = (name: string): HTMLElement =>
    host.querySelector(`[role="menuitem"][data-command="menu.${name}"]`)!;
  const press = (element: HTMLElement): void =>
    act(() => {
      element.dispatchEvent(new MouseEvent('pointerdown', { bubbles: true }));
      element.click();
    });

  beforeEach(() => {
    host = document.createElement('div');
    document.body.append(host);
    designer = fixture(host);
    root = createRoot(host);
    // The fixture supplies the Designer API fields read by the real RibbonMenu.
    act(() =>
      root.render(
        React.createElement(
          DesignerContext.Provider,
          { value: designer as unknown as DesignerApi },
          React.createElement(RibbonMenu),
        ),
      ),
    );
  });
  afterEach(() => {
    act(() => root.unmount());
    host.remove();
  });

  it('renders the configured sections and all fifteen named native buttons in order', () => {
    show();
    titles.forEach((title, index) => {
      const section = host.querySelector(
        `[role="group"][aria-label="${title}"]`,
      )!;
      const tiles = Array.from(
        section.querySelectorAll<HTMLButtonElement>('button[role="menuitem"]'),
      );
      expect(tiles.map((tile) => tile.dataset.command)).toEqual(
        groups[index].map((name) => `menu.${name}`),
      );
      groups[index].forEach((name, tileIndex) => {
        const command = designer.getCommand(name)!;
        expect(tiles[tileIndex].getAttribute('aria-label')).toBe(
          resolveText(command.title, englishResources),
        );
        expect(
          tiles[tileIndex].querySelector('svg')?.getAttribute('data-icon'),
        ).toBe(command.iconClass);
        expect(tiles[tileIndex].tabIndex).toBe(0);
      });
    });
    expect(host.querySelector('[role="separator"]')).not.toBeNull();
    expect(row('openPasteSpecialDialog').getAttribute('aria-label')).toBe(
      'Paste Special...',
    );
  });

  it.each([
    'pasteTranspose',
    'pasteValuesAndFormatting',
    'pasteLinkedPicture',
    'openPasteSpecialDialog',
  ])('dispatches %s and dismisses the menu', (name) => {
    show();
    press(row(name));
    expect(designer.executeCommand).toHaveBeenCalledExactlyOnceWith(name, name);
    expect(designer.openMenu).toBeNull();
  });

  it('omits invisible commands, keeps the disabled commands unavailable and updates live state', () => {
    designer.states.pasteAll = { enabled: false };
    designer.states.pasteLink = { visible: false };
    designer.states.openPasteSpecialDialog = { enabled: false };
    show();
    expect(row('pasteLink')).toBeNull();
    expect(row('pasteAll')).toHaveProperty('disabled', true);
    expect(row('openPasteSpecialDialog').getAttribute('aria-disabled')).toBe(
      'true',
    );
    press(row('pasteAll'));
    press(row('openPasteSpecialDialog'));
    expect(designer.executeCommand).not.toHaveBeenCalled();
    expect(designer.openMenu?.command).toBe('pasteAll');
    act(() => {
      designer.states.pasteAll = { enabled: true };
      designer.invalidate();
    });
    press(row('pasteAll'));
    expect(designer.executeCommand).toHaveBeenCalledExactlyOnceWith(
      'pasteAll',
      'pasteAll',
    );
  });

  it('allows keyboard focus and Escape without dispatch, and outside press dismisses', () => {
    show();
    const option = row('pasteValues');
    act(() => option.focus());
    expect(document.activeElement).toBe(option);
    act(() =>
      option.dispatchEvent(
        new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }),
      ),
    );
    expect(designer.openMenu).toBeNull();
    show();
    act(() =>
      host.dispatchEvent(new MouseEvent('pointerdown', { bubbles: true })),
    );
    expect(designer.openMenu).toBeNull();
    expect(designer.executeCommand).not.toHaveBeenCalled();
  });
});
