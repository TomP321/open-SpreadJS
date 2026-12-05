// @vitest-environment jsdom
import { ConfigProvider, theme, type ThemeConfig } from 'antd';
import { act, createElement } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { Designer } from '../lib/designer.ts';
import { DialogHost } from '../lib/dialogs/DialogHost.tsx';
import { extraTemplates } from '../lib/dialogs/extra-templates.ts';
import { compactTemplateWidths } from '../lib/dialogs/compact-template-widths.ts';
import type { DialogState } from '../lib/designer-api.ts';
import { englishResources } from '../lib/resources.ts';

Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });
const light: ThemeConfig = { token: { controlHeight: 32, marginSM: 12 } };
const dark: ThemeConfig = {
  algorithm: theme.darkAlgorithm,
  token: { controlHeight: 48, marginSM: 20 },
};

describe('consumer-themed compact templates', () => {
  let host: HTMLDivElement;
  let root: Root;
  let designer: Designer;

  beforeEach(() => {
    host = document.createElement('div');
    document.body.append(host);
    root = createRoot(host);
    designer = Object.assign(Object.create(Designer.prototype), {
      resources: englishResources,
      closeDialog: vi.fn(),
      invalidate: vi.fn(),
    });
  });
  afterEach(() => {
    act(() => root.unmount());
    host.remove();
  });

  function entry(name: string, data: DialogState['data']): DialogState {
    const template = extraTemplates.find((item) => item.templateName === name);
    if (!template) throw new Error('Missing template: ' + name);
    return { name, template, data, nonce: 0 };
  }
  function render(dialog: DialogState, consumerTheme: ThemeConfig): void {
    act(() =>
      root.render(
        createElement(
          ConfigProvider,
          { theme: consumerTheme },
          createElement(DialogHost, { designer, entry: dialog }),
        ),
      ),
    );
  }
  function control<T extends HTMLElement = HTMLElement>(selector: string): T {
    const element = host.querySelector<T>(selector);
    if (!element) throw new Error('Missing control: ' + selector);
    return element;
  }

  it.each([
    ['rowHeightDialogTemplate', 'size', '24.5', 'input.gc-template-input'],
    ['columnWidthDialogTemplate', 'size', '90', 'input.gc-template-input'],
    ['defaultRowHeightDialogTemplate', 'size', '28', 'input.gc-template-input'],
    [
      'defaultColumnWidthDialogTemplate',
      'size',
      '96',
      'input.gc-template-input',
    ],
    ['insertTableDialogTemplate', 'range', 'A1:C5', '.gc-create-table-range'],
    ['GoalSeekDialogTemplate', 'formulaCell', '$D$8', '.gc-goal-cell'],
    [
      'protectSheetDialogTemplate',
      'password',
      'sample',
      '.gc-protect-password',
    ],
    [
      'unprotectSheetDialogTemplate',
      'password',
      'sample',
      '.gc-unprotect-password',
    ],
    ['protectWorkbookDialog', 'password', 'sample', '.gc-protect-password'],
    [
      'confirmPasswordDialogTemplate',
      'password',
      'sample',
      '.gc-confirm-password',
    ],
    ['formatCommentDialogTemplate', 'text', 'A comment', '.gc-comment-text'],
  ] as const)(
    '%s grows with theme control size and retains the input and focus',
    (name, binding, value, selector) => {
      const width = compactTemplateWidths.get(name)!; // width factor of the template, in control heights
      const dialog = entry(name, { [binding]: value });
      render(dialog, light);
      const surface = control('.gc-dialog-compact-flow');
      const field = control<HTMLInputElement | HTMLTextAreaElement>(selector);
      expect(surface.style.width).toBe(`${32 * width}px`);
      expect(surface.style.height).toBe('auto');
      expect(surface.style.maxHeight).toBe('60vh');
      expect(surface.style.getPropertyValue('--sjs-dialog-gap')).toBe('12px');
      act(() => field.focus());
      render(dialog, dark);
      expect(surface.style.width).toBe(`${48 * width}px`);
      expect(surface.style.getPropertyValue('--sjs-dialog-gap')).toBe('20px');
      expect(control(selector)).toBe(field);
      expect(document.activeElement).toBe(field);
      expect(field.value).toBe(value);
      expect(dialog.data[binding]).toBe(value);
      if (binding === 'password')
        expect(field.getAttribute('type')).toBe('password');
    },
  );

  it('retains all protection permissions and keeps their binding after the theme change', () => {
    const dialog = entry('protectSheetDialogTemplate', {
      password: '',
      allowSelectLockedCells: false,
    });
    render(dialog, light);
    const permissions = host.querySelectorAll<HTMLInputElement>(
      'input[type="checkbox"]',
    );
    expect(permissions).toHaveLength(18);
    const first = control<HTMLInputElement>(
      'input[aria-label="Select locked cells"]',
    );
    act(() => first.click());
    render(dialog, dark);
    expect(control('input[aria-label="Select locked cells"]')).toBe(first);
    expect(first.checked).toBe(true);
    expect(dialog.data.allowSelectLockedCells).toBe(true);
  });

  it('keeps Goal Seek Status values and disabled Step/Pause controls in the wrapping footer', () => {
    const dialog = entry('GoalSeekStatusDialogTemplate', {
      goalSeekMessage: 'Found a solution',
      goalSeekTarget: '12',
      goalSeekCurrent: '12',
    });
    render(dialog, light);
    const step = control<HTMLButtonElement>('button.gc-goal-seek-step');
    const pause = control<HTMLButtonElement>('button.gc-goal-seek-pause');
    const footer = control('[data-dialog-footer]');
    render(dialog, dark);
    expect(control('.gc-dialog-compact-flow').style.width).toBe(
      `${48 * compactTemplateWidths.get('GoalSeekStatusDialogTemplate')!}px`,
    );
    expect(footer.contains(step) && footer.contains(pause)).toBe(true);
    expect(step.disabled && pause.disabled).toBe(true);
    expect(control('.gc-goal-seek-message').textContent).toBe(
      'Found a solution',
    );
    expect(
      Array.from(
        host.querySelectorAll('.gc-goal-seek-value'),
        (item) => item.textContent,
      ),
    ).toEqual(['12', '12']);
  });
});
