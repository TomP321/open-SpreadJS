// @vitest-environment jsdom
// TASK 133: Ant Design owns ribbon control cursors. Keep the command actions
// and the structural resize cursor contract of the custom formula editor.
import { describe, expect, it, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import { CommandControl } from '../lib/ribbon/controls.tsx';
import { DesignerContext } from '../lib/store.ts';
import type { DesignerApi } from '../lib/designer-api.ts';
import type { ICommand } from '../lib/types.ts';

const css = readFileSync(
  resolve(process.cwd(), 'styles/gc.spread.sheets.designer.light.min.css'),
  'utf8',
);
Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });

const commands: Record<string, ICommand> = {
  copy: { commandName: 'copy', title: 'Copy' },
  bold: {
    commandName: 'bold',
    title: 'Bold',
    type: 'checkbox',
    iconClass: 'ribbon-button-bold',
  },
  undo: { commandName: 'undo', title: 'Undo' },
  redo: { commandName: 'redo', title: 'Redo' },
  fontFamily: {
    commandName: 'fontFamily',
    title: 'Font Family',
    type: 'comboBox',
    dropdownList: [{ text: 'Calibri', value: 'Calibri' }],
  },
};

function withRibbon(
  callback: (
    host: HTMLElement,
    designer: {
      executeCommand: ReturnType<typeof vi.fn>;
      openMenu: DesignerApi['openMenu'];
    },
  ) => void,
): void {
  const host = document.createElement('div');
  document.body.append(host);
  const root = createRoot(host);
  const designer = {
    resources: {},
    openMenu: null,
    _menuOwner: null,
    _menuToggleClosedByPress: false,
    getCommand: (name: string) => commands[name],
    getCommandState: (name: string) =>
      name === 'fontFamily' ? { value: 'Calibri' } : {},
    executeCommand: vi.fn(),
    invalidate: vi.fn(),
  };
  try {
    // Supply the subset of DesignerApi consumed by these controls.
    act(() =>
      root.render(
        React.createElement(
          DesignerContext.Provider,
          { value: designer as unknown as DesignerApi },
          ...Object.keys(commands).map((name) =>
            React.createElement(CommandControl, { name, key: name }),
          ),
        ),
      ),
    );
    callback(host, designer);
  } finally {
    act(() => root.unmount());
    host.remove();
  }
}

describe('TASK 133 designer control interaction', () => {
  it('named ribbon buttons and checkboxes dispatch their respective commands', () => {
    withRibbon((host, designer) => {
      const copy = host.querySelector<HTMLButtonElement>(
        'button[aria-label="Copy"]',
      )!;
      const bold = host.querySelector<HTMLButtonElement>(
        '[role="checkbox"][aria-label="Bold"]',
      )!;
      act(() => copy.click());
      act(() => bold.click());
      expect(designer.executeCommand.mock.calls).toEqual([
        ['copy', 'copy'],
        ['bold', 'bold', true],
      ]);
    });
  });

  it('undo/redo actions and the Font Family menu remain operable by name', () => {
    withRibbon((host, designer) => {
      for (const label of ['Undo', 'Redo']) {
        const control = host.querySelector<HTMLButtonElement>(
          `button[aria-label="${label}"]`,
        )!;
        act(() => control.click());
        expect(designer.executeCommand).toHaveBeenLastCalledWith(
          label.toLowerCase(),
          label.toLowerCase(),
        );
      }
      const font = host.querySelector<HTMLButtonElement>(
        'button[aria-label="Font Family"]',
      )!;
      act(() => font.click());
      expect(designer.openMenu?.command).toBe('fontFamily');
    });
  });

  it('the formula-bar splitter is w-resize and the panel bottom handle ns-resize', () => {
    expect(css).toMatch(
      /\.gc-designer-formula-bar-splitter \{[^}]*cursor: w-resize/,
    );
    expect(css).toMatch(
      /\.gc-designer-resize-container-vertical-handle \{ height: 10px; position: relative; cursor: ns-resize; \}/,
    );
    expect(css).not.toMatch(
      /\.gc-designer-resize-container-vertical-handle \{[^}]*row-resize/,
    );
  });
});
