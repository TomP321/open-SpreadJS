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

describe('Ant Design conditional formatting galleries', () => {
  let host: HTMLDivElement;
  let root: ReturnType<typeof createRoot>;
  let workbook: GC.Spread.Sheets.Workbook;
  let designer: ReturnType<typeof fixture>;
  let nonce = 0;
  const show = (command: string): void =>
    act(() => {
      designer.openMenu = {
        command,
        anchor: new DOMRect(10, 90, 36, 20),
        nonce: ++nonce,
        level: 0,
      };
      designer.invalidate();
    });
  const group = (title: string): HTMLElement =>
    host.querySelector(`[role="group"][aria-label="${title}"]`)!;
  const option = (command: string): HTMLButtonElement =>
    host.querySelector(`button[data-command="menu.${command}"]`)!;
  const commandsIn = (title: string): string[] =>
    [
      ...group(title).querySelectorAll<HTMLButtonElement>(
        'button[role="menuitem"]',
      ),
    ].map((tile) => tile.dataset.command!.slice(5));
  const press = (element: HTMLElement): void =>
    act(() => {
      element.dispatchEvent(new MouseEvent('pointerdown', { bubbles: true }));
      element.click();
    });
  const key = (element: HTMLElement, value: string): void =>
    act(() => {
      element.dispatchEvent(
        new KeyboardEvent('keydown', { key: value, bubbles: true }),
      );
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

  it('keeps all twelve gradient and solid Data Bars in order with distinct command ids', () => {
    show('dataBar');
    const colors = ['Blue', 'Green', 'Red', 'Orange', 'Light Blue', 'Purple'];
    for (const [title, prefix] of [
      ['Gradient Fill', 'gradientFill'],
      ['Solid Fill', 'solidFill'],
    ]) {
      expect(commandsIn(title)).toEqual(
        colors.map((color) => prefix + color.replace(' ', '') + 'DataBar'),
      );
      expect(
        [...group(title).querySelectorAll('button')].map((tile) =>
          tile.getAttribute('aria-label'),
        ),
      ).toEqual(colors.map((color) => color + ' Data Bar'));
    }
    press(option('solidFillLightBlueDataBar'));
    expect(designer.executeCommand).toHaveBeenCalledExactlyOnceWith(
      'solidFillLightBlueDataBar',
      'solidFillLightBlueDataBar',
    );
    expect(designer.openMenu).toBeNull();
  });

  it('keeps the twelve Color Scales in order and applies the canonical command', () => {
    show('colorScalesList');
    expect(commandsIn('Color Scales')).toEqual(
      [
        'Gyr',
        'Ryg',
        'Gwr',
        'Rwg',
        'Bwr',
        'Rwb',
        'Wr',
        'Rw',
        'Gw',
        'Wg',
        'Gy',
        'Yg',
      ].map((id) => 'colorScale' + id),
    );
    expect(option('colorScaleGyr').querySelector('svg')).not.toBeNull();
    press(option('colorScaleGyr'));
    expect(designer.executeCommand).toHaveBeenCalledExactlyOnceWith(
      'colorScaleGyr',
      'colorScaleGyr',
    );
    expect(designer.openMenu).toBeNull();
  });

  it('keeps all twenty Icon Sets in their groups and applies the selected preset', () => {
    show('iconSetList');
    expect(commandsIn('Directional')).toEqual(
      [
        'ThreeArrowsColored',
        'ThreeArrowsGray',
        '3Triangles',
        'FourArrowsGray',
        'FourArrowsColored',
        'FiveArrowsGray',
        'FiveArrowsColored',
      ].map((id) => 'iconSet' + id),
    );
    expect(commandsIn('Shapes')).toEqual(
      [
        'ThreeTrafficLightsUnRimmed',
        'ThreeTrafficLightsRimmed',
        'ThreeSigns',
        'FourTrafficLights',
        'FourRedToBlack',
      ].map((id) => 'iconSet' + id),
    );
    expect(commandsIn('Indicators')).toEqual(
      ['ThreeSymbolsCircled', 'ThreeSymbolsUnCircled', 'ThreeFlags'].map(
        (id) => 'iconSet' + id,
      ),
    );
    expect(commandsIn('Ratings')).toEqual(
      [
        'ThreeStars',
        'FourRatings',
        'FiveQuarters',
        'FiveRatings',
        'FiveBoxes',
      ].map((id) => 'iconSet' + id),
    );
    press(option('iconSetThreeStars'));
    expect(designer.executeCommand).toHaveBeenCalledExactlyOnceWith(
      'iconSetThreeStars',
      'iconSetThreeStars',
    );
    expect(designer.openMenu).toBeNull();
  });

  it.each([
    ['dataBar', 'moreDataBarRules'],
    ['colorScalesList', 'moreColorScaleRules'],
    ['iconSetList', 'moreIconSetRules'],
  ])(
    'dispatches the %s More Rules action through its original command',
    (gallery, command) => {
      show(gallery);
      const button = option(command);
      expect(button.getAttribute('aria-label')).toBe('More Rules...');
      expect(host.querySelector('[role="separator"]')).not.toBeNull();
      press(button);
      expect(designer.executeCommand).toHaveBeenCalledExactlyOnceWith(
        command,
        command,
      );
      expect(designer.openMenu).toBeNull();
    },
  );

  it('opens the mixed gallery on hover inside Conditional Formatting without dispatching the parent', () => {
    show('conditionFormat');
    const parent = host.querySelector<HTMLElement>(
      '[role="menuitem"][data-command="menu.dataBar"]',
    )!;
    act(() =>
      parent.dispatchEvent(new MouseEvent('mouseover', { bubbles: true })),
    );
    expect(parent.getAttribute('aria-expanded')).toBe('true');
    expect(designer.executeCommand).not.toHaveBeenCalled();
    press(option('gradientFillBlueDataBar'));
    expect(designer.executeCommand).toHaveBeenCalledExactlyOnceWith(
      'gradientFillBlueDataBar',
      'gradientFillBlueDataBar',
    );
    expect(designer.openMenu).toBeNull();
  });

  it('supports focus, keyboard entry and return, Escape and external dismiss', () => {
    show('conditionFormat');
    const parent = host.querySelector<HTMLElement>(
      '[role="menuitem"][data-command="menu.colorScalesList"]',
    )!;
    act(() => parent.focus());
    key(parent, 'ArrowRight');
    expect(document.activeElement).toBe(option('colorScaleGyr'));
    key(option('colorScaleGyr'), 'ArrowLeft');
    expect(document.activeElement).toBe(parent);
    expect(option('colorScaleGyr')).toBeNull();
    key(parent, 'Escape');
    expect(designer.openMenu).toBeNull();
    show('iconSetList');
    expect(option('iconSetThreeArrowsColored').tabIndex).toBe(0);
    act(() => option('iconSetThreeArrowsColored').focus());
    expect(document.activeElement).toBe(option('iconSetThreeArrowsColored'));
    key(option('iconSetThreeArrowsColored'), 'Escape');
    expect(designer.openMenu).toBeNull();
    show('dataBar');
    act(() =>
      host.dispatchEvent(new MouseEvent('pointerdown', { bubbles: true })),
    );
    expect(designer.openMenu).toBeNull();
    expect(designer.executeCommand).not.toHaveBeenCalled();
  });
});
