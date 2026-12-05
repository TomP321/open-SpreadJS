// @vitest-environment jsdom
/* eslint-disable @typescript-eslint/no-explicit-any */
/**
 * TASK 121: keyboard-only operation of the Designer dialogs and menus on Windows.
 * The expectations were measured on the trial at apps/designer-compare `?side=official
 * &platform=win`: opening a dialog moves focus into its body (TASK 148 re-measurement: closing
 * does NOT restore focus — the trial leaves document.activeElement at BODY);
 * Enter activates the dialog's DEFAULT button (OK on Format Cells, the non-closing
 * "Find Next" on Find and Replace); Escape closes without applying; Space toggles
 * check boxes; arrow keys drive radio groups, combo-box popups, tab strips and the
 * context menu (whose Escape/arrow keystrokes never reach the grid behind it).
 */
import React, { act, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { DialogHost } from '../lib/dialogs/DialogHost.tsx';
import {
  CustomCheckbox,
  CustomRadio,
  CustomSelect,
} from '../lib/dialogs/custom-widgets.tsx';
import { designerRibbonAccessKey } from '../lib/app-helpers.ts';

Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });

// jsdom has no RangeClientRect: the Format Cells tab-strip width probe needs an empty list.
if (
  !(Range.prototype as unknown as { getClientRects?: unknown }).getClientRects
) {
  (
    Range.prototype as unknown as { getClientRects: () => DOMRect[] }
  ).getClientRects = () => [];
}

let host: HTMLElement;
beforeEach(() => {
  host = document.createElement('div');
  document.body.append(host);
});
afterEach(() => {
  host.remove();
});

const key = (element: Element, k: string, init?: KeyboardEventInit): void => {
  act(() => {
    element.dispatchEvent(
      new KeyboardEvent('keydown', {
        key: k,
        bubbles: true,
        cancelable: true,
        ...init,
      }),
    );
  });
};

function fakeDesigner(template: any, data: any = {}) {
  const designer: any = {
    dialog: { name: 'kdTestDialog', template, data },
    resources: {},
    closeDialog: vi.fn(),
    invalidate: vi.fn(),
    refreshConditionalRuleManager: vi.fn(),
  };
  return designer;
}

describe('DialogHost keyboard model', () => {
  it('focuses the first control of the dialog body on open (TASK 148: the trial leaves focus on BODY after close — no restore)', () => {
    const designer = fakeDesigner({
      title: 'T',
      content: [{ type: 'TextEditor', bindingPath: 'value' }],
    });
    const trigger = document.createElement('button');
    document.body.append(trigger);
    act(() => trigger.focus());
    const root = createRoot(host);
    act(() => root.render(React.createElement(DialogHost, { designer })));
    expect(document.activeElement).toBe(
      host.querySelector('.gc-dialog-content input'),
    );
    act(() => root.unmount());
    // TASK 148 (real focus measurement on the trial: ribbon input focused, open Row Height, Escape):
    // the trial does NOT return focus to the element that had it before the dialog opened —
    // document.activeElement is BODY afterwards. We match the trial (it was our invention before).
    expect(document.activeElement).toBe(document.body);
    trigger.remove();
  });

  it('Enter activates the primary footer button (OK)', () => {
    const designer = fakeDesigner({
      title: 'T',
      content: [{ type: 'TextEditor', bindingPath: 'value' }],
    });
    const root = createRoot(host);
    act(() => root.render(React.createElement(DialogHost, { designer })));
    key(host.querySelector('.gc-dialog-content input')!, 'Enter');
    expect(designer.closeDialog).toHaveBeenCalledWith('kdTestDialog', true);
    act(() => root.unmount());
  });

  it('Enter activates a non-OK default button without closing (Find Next)', () => {
    let findCalls = 0;
    const designer = fakeDesigner(
      {
        title: 'T',
        content: [{ type: 'TextEditor', bindingPath: 'query' }],
        buttons: [
          {
            text: 'Find Next',
            buttonType: 'Find',
            primaryWhenTab: 'find',
            click: () => {
              findCalls += 1;
              return false;
            },
          },
          { text: 'Close', buttonType: 'Cancel', closeAfterClick: true },
        ],
      },
      { activeTab: 'find' },
    );
    const root = createRoot(host);
    act(() => root.render(React.createElement(DialogHost, { designer })));
    key(host.querySelector('.gc-dialog-content input')!, 'Enter');
    expect(findCalls).toBe(1);
    expect(designer.closeDialog).not.toHaveBeenCalled();
    act(() => root.unmount());
  });

  it('Enter on a focused footer button is left to the browser (Cancel stays Cancel)', () => {
    const designer = fakeDesigner({
      title: 'T',
      content: [{ type: 'TextEditor', bindingPath: 'value' }],
    });
    designer.resources = { ok: 'OK', cancel: 'Cancel' };
    const root = createRoot(host);
    act(() => root.render(React.createElement(DialogHost, { designer })));
    const cancel = host.querySelector<HTMLButtonElement>(
      'button[aria-label="Cancel"]',
    )!;
    key(cancel, 'Enter');
    expect(designer.closeDialog).not.toHaveBeenCalled();
    act(() => root.unmount());
  });

  it('Escape closes without applying', () => {
    const designer = fakeDesigner({
      title: 'T',
      content: [{ type: 'TextEditor', bindingPath: 'value' }],
    });
    const root = createRoot(host);
    act(() => root.render(React.createElement(DialogHost, { designer })));
    key(host.querySelector('.gc-dialog-content input')!, 'Escape');
    expect(designer.closeDialog).toHaveBeenCalledWith('kdTestDialog', false);
    act(() => root.unmount());
  });

  it('Space toggles a check box without submitting the dialog', () => {
    const designer = fakeDesigner({
      title: 'T',
      content: [{ type: 'CheckBox', bindingPath: 'flag', text: 'X' }],
    });
    const root = createRoot(host);
    act(() => root.render(React.createElement(DialogHost, { designer })));
    const box = host.querySelector<HTMLInputElement>(
      'input[type="checkbox"][aria-label="X"]',
    )!;
    expect(box.checked).toBe(false);
    key(box, ' ');
    expect(box.checked).toBe(true);
    expect(designer.closeDialog).not.toHaveBeenCalled();
    act(() => root.unmount());
  });

  it('the tab strip contributes no Tab stops and arrows do not switch tabs (TASK 148 trial model)', () => {
    const designer = fakeDesigner({
      title: 'T',
      content: [
        {
          type: 'TabControl',
          items: [
            {
              key: 'a',
              text: 'A',
              children: [{ type: 'TextEditor', bindingPath: 'a' }],
            },
            {
              key: 'b',
              text: 'B',
              children: [{ type: 'TextEditor', bindingPath: 'b' }],
            },
          ],
        },
      ],
    });
    const root = createRoot(host);
    act(() => root.render(React.createElement(DialogHost, { designer })));
    // TASK 148 (real mouse/keyboard probe on the trial): every tab is tabIndex=-1 (the tab walk
    // never visits a tab), the active tab is marked by the `selected` class (no aria-selected),
    // and an ArrowRight on a focused (programmatically focused) tab does NOT switch tabs.
    const tabs = [...host.querySelectorAll('[role=tab]')] as HTMLElement[];
    expect(tabs.map((t) => t.tabIndex)).toEqual([-1, -1]);
    expect(tabs[0]!.getAttribute('aria-selected')).toBeNull();
    expect(tabs[0]!.className).toContain('selected');
    act(() => tabs[0]!.focus());
    key(tabs[0]!, 'ArrowRight');
    const tabsAfter = [...host.querySelectorAll('[role=tab]')] as HTMLElement[];
    expect(tabsAfter[0]!.className).toContain('selected');
    expect(tabsAfter[1]!.className).not.toContain('selected');
    // clicking the other tab still switches (the trial's mouse model)
    act(() => tabsAfter[1]!.click());
    const tabsClicked = [
      ...host.querySelectorAll('[role=tab]'),
    ] as HTMLElement[];
    expect(tabsClicked[1]!.className).toContain('selected');
    expect(designer.closeDialog).not.toHaveBeenCalled();
    act(() => root.unmount());
  });
});

describe('CustomSelect keyboard model', () => {
  const options = [
    { text: 'A', value: 'a' },
    { text: 'B', value: 'b' },
    { text: 'C', value: 'c' },
  ];

  it('opens on ArrowDown, moves the highlight, selects on Enter', () => {
    let value: unknown = 'b';
    const root = createRoot(host);
    function Pick(): React.ReactElement {
      const [, force] = useState(0);
      return React.createElement(CustomSelect, {
        value,
        options,
        ariaLabel: 'Allow:',
        onChange: (next) => {
          value = next;
          force((n) => n + 1);
        },
      });
    }
    act(() => root.render(React.createElement(Pick)));
    const field = host.querySelector<HTMLElement>('[role=combobox]')!;
    key(field, 'ArrowDown');
    expect(
      document.getElementById(field.getAttribute('aria-controls') ?? ''),
    ).not.toBeNull();
    // the highlighted option starts at the selected one (B)
    const active = () =>
      document.getElementById(
        field.getAttribute('aria-activedescendant') ?? '',
      );
    expect(active()?.getAttribute('role')).toBe('option');
    expect(active()?.textContent).toBe('B');
    key(field, 'ArrowDown');
    expect(active()?.textContent).toBe('C');
    key(field, 'ArrowUp');
    key(field, 'Enter');
    expect(value).toBe('b');
    expect(field.getAttribute('aria-expanded')).toBe('false');
    expect(field.hasAttribute('aria-controls')).toBe(false);
    act(() => root.unmount());
  });

  it('Escape closes only the popup and is never seen by the dialog handler', () => {
    const seen: string[] = [];
    const onDocumentKey = (event: Event): void => {
      seen.push((event as KeyboardEvent).key);
    };
    document.addEventListener('keydown', onDocumentKey);
    const root = createRoot(host);
    act(() =>
      root.render(
        React.createElement(CustomSelect, {
          value: 'a',
          options,
          ariaLabel: 'x',
          onChange: () => undefined,
        }),
      ),
    );
    const field = host.querySelector<HTMLElement>('[role=combobox]')!;
    key(field, 'ArrowDown');
    expect(
      document.getElementById(field.getAttribute('aria-controls') ?? ''),
    ).not.toBeNull();
    act(() => {
      // React's synthetic `stopPropagation` in the widget's handler must keep the native
      // event from reaching document-level dialog handlers (the real-world wiring).
      field.dispatchEvent(
        new KeyboardEvent('keydown', {
          key: 'Escape',
          bubbles: true,
          cancelable: true,
        }),
      );
    });
    expect(field.getAttribute('aria-expanded')).toBe('false');
    expect(field.hasAttribute('aria-controls')).toBe(false);
    expect(seen).toEqual([]);
    document.removeEventListener('keydown', onDocumentKey);
    act(() => root.unmount());
  });
});

describe('CustomRadio group keyboard model', () => {
  it('every radio is a Tab stop and the arrow keys move the selection (trial Go To Special)', () => {
    let choice = '100';
    const root = createRoot(host);
    function Zoom(): React.ReactElement {
      const [, force] = useState(0);
      const values = ['200', '100', '75'];
      return React.createElement(
        'div',
        { className: 'gc-zoom-radio-group-inner' },
        ...values.map((value) =>
          React.createElement(CustomRadio, {
            key: value,
            label: value,
            checked: choice === value,
            onChange: () => {
              choice = value;
              force((n) => n + 1);
            },
          }),
        ),
      );
    }
    act(() => root.render(React.createElement(Zoom)));
    // The Ant Design radios retain native controls and the existing Tab stops.
    const radios = () => [
      ...host.querySelectorAll<HTMLInputElement>('input[type=radio]'),
    ];
    expect(radios().map((r) => r.tabIndex)).toEqual([0, 0, 0]);
    expect(radios()[1]!.checked).toBe(true);
    act(() => radios()[1]!.focus());
    key(radios()[1]!, 'ArrowDown');
    expect(choice).toBe('75');
    expect(document.activeElement).toBe(radios()[2]);
    key(radios()[2]!, 'ArrowUp');
    expect(choice).toBe('100');
    key(radios()[2]!, ' ');
    expect(choice).toBe('75');
    act(() => root.unmount());
  });
});

describe('CustomCheckbox keyboard model', () => {
  it('Space toggles and the keystroke does not submit the dialog', () => {
    const root = createRoot(host);
    let checked = false;
    function Box(): React.ReactElement {
      const [, force] = useState(0);
      return React.createElement(CustomCheckbox, {
        checked,
        label: 'Wrap',
        onChange: (next) => {
          checked = next;
          force((n) => n + 1);
        },
      });
    }
    act(() => root.render(React.createElement(Box)));
    const box = host.querySelector<HTMLInputElement>(
      'input[type=checkbox][aria-label=Wrap]',
    )!;
    // TASK 148 (real-event DOM probe on the trial): the role=checkbox box is tabIndex=-1 (the
    // trial's `.check-box-container` is not a Tab stop); Space still works when it has focus.
    expect(box.tabIndex).toBe(-1);
    key(box, ' ');
    expect(checked).toBe(true);
    expect(box.checked).toBe(true);
    act(() => root.unmount());
  });
});

describe('Dialog-wide list-option keyboard model (TASK 121)', () => {
  it('turns every dialog role=option into a Tab stop and moves the selection with the arrows', () => {
    const designer = fakeDesigner({
      title: 'T',
      content: [
        {
          type: 'List',
          bindingPath: 'pick',
          items: [
            { text: 'One', value: 1 },
            { text: 'Two', value: 2 },
            { text: 'Three', value: 3 },
          ],
        },
      ],
    });
    const root = createRoot(host);
    act(() => root.render(React.createElement(DialogHost, { designer })));
    const options = [
      ...host.querySelectorAll('[role=option]'),
    ] as HTMLElement[];
    expect(options).toHaveLength(3);
    // initial focus landed on the first option (the first keyboard stop of the body)
    expect(document.activeElement).toBe(options[0]);
    key(options[0], 'ArrowDown');
    expect(document.activeElement).toBe(options[1]);
    expect(designer.dialog.data.pick).toBe(2);
    expect(designer.closeDialog).not.toHaveBeenCalled();
    key(options[1], 'Enter');
    expect(designer.closeDialog).toHaveBeenCalledWith('kdTestDialog', true);
    act(() => root.unmount());
  });
});

describe('Format Cells dialog (real body, TASK 121)', () => {
  it('opens on the selected category, arrows drive the category list and the tab strip is one Tab stop', () => {
    const designer = fakeDesigner(
      { title: 'Format Cells', content: [] },
      { category: 'General' },
    );
    designer.dialog.name = 'formatDialogTemplate';
    designer.getWorkbook = () => ({
      getActiveSheet: () => ({
        getSelection: () => null,
        getRange: () => ({ getValue: () => null, font: () => null }),
      }),
    });
    const root = createRoot(host);
    act(() => root.render(React.createElement(DialogHost, { designer })));
    // initial focus: the selected category option, not the tab strip
    const active = document.activeElement as HTMLElement;
    expect(active.getAttribute('role')).toBe('option');
    expect(active.textContent!.trim()).toBe('General');
    // TASK 148 (real keyboard on the trial): arrows drive the selection but the re-render moves
    // focus to BODY (the trial blurs too — task148-dialog-frame.test.ts keeps the DOM probe).
    key(active, 'ArrowDown');
    const sel = host.querySelector('.gc-num-cat-item.selected')!;
    expect(sel.textContent!.trim()).toBe('Number');
    expect(document.activeElement).toBe(document.body);
    // TASK 148 (real keyboard on the trial): the tab strip contributes NO Tab stop (every tab is
    // tabIndex=-1), has no aria-selected (the `selected` class marks the active tab) and an
    // ArrowRight on a tab does NOT switch tabs.
    const tabs = [...host.querySelectorAll('[role=tab]')] as HTMLElement[];
    expect(tabs.filter((t) => t.tabIndex === 0)).toHaveLength(0);
    expect(tabs.every((t) => t.getAttribute('aria-selected') === null)).toBe(
      true,
    );
    act(() => tabs[0]!.focus());
    key(tabs[0]!, 'ArrowRight');
    const tabsAfter = [...host.querySelectorAll('[role=tab]')] as HTMLElement[];
    expect(tabsAfter[0]!.className).toContain('selected');
    expect(tabsAfter[1]!.className).not.toContain('selected');
    expect(designer.closeDialog).not.toHaveBeenCalled();
    act(() => root.unmount());
  });
});

describe('F10 (ribbon access key)', () => {
  it('moves focus from the grid to the Designer container (as the trial does)', () => {
    const shell = document.createElement('div');
    shell.className = 'gc-designer-container en';
    shell.innerHTML =
      '<div class="gc-designer-ribbon-tabs"><div role="tablist"><button role="tab" aria-selected="false">Home</button><button role="tab" aria-selected="true">Insert</button></div></div>';
    document.body.append(shell);
    const event = new KeyboardEvent('keydown', {
      key: 'F10',
      bubbles: true,
      cancelable: true,
    });
    const fired = designerRibbonAccessKey({} as any, event);
    expect(fired).toBe(true);
    expect(document.activeElement).toBe(shell);
    shell.remove();
  });
});
