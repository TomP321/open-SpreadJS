// @vitest-environment jsdom
import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { GC } from '@mescius/spread-sheets';
import { DesignerContext } from '../lib/store.ts';
import type { DesignerApi, RibbonMenuState } from '../lib/designer-api.ts';
import { RibbonMenu } from '../lib/ribbon/menus.tsx';
import { DefaultConfig, resolveRibbon } from '../lib/config.ts';
import { englishResources } from '../lib/resources.ts';
import { mergeResources } from '../lib/resolve.ts';
import { stubCanvas2d } from './canvas-stub.js';

Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });
stubCanvas2d();

function fixture(host: HTMLElement, workbook: GC.Spread.Sheets.Workbook) {
  const home = resolveRibbon(DefaultConfig).panels[0];
  const listeners = new Set<() => void>();
  let version = 0;
  return {
    host,
    resources: englishResources,
    getWorkbook: () => workbook,
    getConfig: () => ({ ribbon: [home] }),
    activeTab: home.id,
    getCommand: (name: string) => DefaultConfig.commandMap?.[name],
    getCommandState: () => ({}),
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

describe('Ant Design Named Cell Templates gallery', () => {
  let host: HTMLDivElement;
  let root: ReturnType<typeof createRoot>;
  let workbook: GC.Spread.Sheets.Workbook;
  let designer: ReturnType<typeof fixture>;
  let nonce = 0;
  const show = (): void =>
    act(() => {
      designer.openMenu = {
        command: 'namedCellTemplates',
        anchor: new DOMRect(10, 90, 36, 20),
        nonce: ++nonce,
        level: 0,
      };
      designer.invalidate();
    });
  const group = (title: string): HTMLElement =>
    host.querySelector(`[role="group"][aria-label="${title}"]`)!;
  const action = (label: string): HTMLButtonElement =>
    host.querySelector(`button[role="menuitem"][aria-label="${label}"]`)!;
  const press = (element: HTMLElement): void =>
    act(() => {
      element.dispatchEvent(new MouseEvent('pointerdown', { bubbles: true }));
      element.click();
    });

  beforeEach(() => {
    host = document.createElement('div');
    document.body.append(host);
    workbook = new GC.Spread.Sheets.Workbook();
    designer = fixture(host, workbook);
    root = createRoot(host);
    // The fixture implements the Designer fields read by RibbonMenu and its galleries.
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
    workbook.destroy();
    host.remove();
  });

  it('keeps the three sections, all 21 named choices and their canonical attributes', () => {
    show();
    const titles = ['Financial', 'Status & Scoring', 'Data & Interaction'];
    expect(
      [...host.querySelectorAll('[role="group"]')].map((node) =>
        node.getAttribute('aria-label'),
      ),
    ).toEqual(titles);
    const namesByGroup = [
      [
        'Financial Amount',
        'Growth Rate',
        'Budget Variance',
        'Currency',
        'Accounting',
      ],
      [
        'Workflow Status',
        'Completion Bar',
        'Priority Level',
        'Due Date',
        'Grade Score',
        'Inventory Level',
        'Star Rating',
        'Yes/No Toggle',
      ],
      [
        'Heat Map',
        'Editable Field',
        'Top/Bottom',
        'Duplicate Check',
        'Email Address',
        'Active Row',
        'Hover Row',
        'Crosshair',
      ],
    ];
    titles.forEach((title, index) => {
      const choices = [
        ...group(title).querySelectorAll<HTMLButtonElement>(
          'button[role="menuitem"]',
        ),
      ];
      expect(
        choices.map((choice) => choice.getAttribute('aria-label')),
      ).toEqual(namesByGroup[index]);
      expect(choices.map((choice) => choice.dataset.value)).toEqual(
        namesByGroup[index],
      );
      expect(choices.map((choice) => choice.dataset.command)).toEqual(
        namesByGroup[index].map(
          (name) => 'menu.namedCellTemplatesListContent.' + name,
        ),
      );
      expect(choices.every((choice) => choice.tabIndex === 0)).toBe(true);
    });
    expect(
      action('Financial Amount').querySelector('[data-value="12,500.50"]')
        ?.textContent,
    ).toContain('-3,200.75');
    expect(
      action('Workflow Status').querySelector('[data-value="Completed"]')
        ?.textContent,
    ).toContain('In Progress');
    expect(
      action('Star Rating').querySelector('[data-value="★★★"]')?.textContent,
    ).toContain('★★★☆☆');
  });

  it('resolves the section titles through the current resources without changing the values', () => {
    designer.resources = mergeResources(englishResources, {
      ribbon: {
        menus: {
          financial: 'Finanza',
          statusScoring: 'Stato',
          dataInteraction: 'Dati',
        },
      },
    }) as typeof englishResources; // The merge changes only string values in the existing resource tree.
    show();
    expect(group('Finanza').querySelectorAll('button')).toHaveLength(5);
    expect(group('Stato').querySelectorAll('button')).toHaveLength(8);
    expect(group('Dati').querySelectorAll('button')).toHaveLength(8);
    expect(action('Crosshair').dataset.value).toBe('Crosshair');
  });

  it('preserves informational previews and the existing no-op, and closes on Escape or external press', () => {
    show();
    const card = action('Financial Amount');
    act(() => card.focus());
    expect(document.activeElement).toBe(card);
    press(card);
    expect(designer.executeCommand).not.toHaveBeenCalled();
    expect(designer.openMenu?.command).toBe('namedCellTemplates');
    act(() =>
      card.dispatchEvent(
        new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }),
      ),
    );
    expect(designer.openMenu).toBeNull();
    show();
    act(() =>
      host.dispatchEvent(new MouseEvent('pointerdown', { bubbles: true })),
    );
    expect(designer.openMenu).toBeNull();
  });

  it('constrains the gallery to the available host width and scrolls internally', () => {
    vi.spyOn(host, 'getBoundingClientRect').mockReturnValue(
      new DOMRect(0, 0, 420, 500),
    );
    show();
    const menu = host.querySelector<HTMLElement>('[role="menu"]')!;
    expect(menu.style.width).toBe('408px');
    expect(menu.style.maxHeight).toBe('364px');
    expect(menu.style.overflowY).toBe('auto');
  });
});
