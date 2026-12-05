// @vitest-environment jsdom
import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { GC } from '@mescius/spread-sheets';
import { DesignerContext } from '../lib/store.ts';
import type { DesignerApi, RibbonMenuState } from '../lib/designer-api.ts';
import { RibbonMenu } from '../lib/ribbon/menus.tsx';
import { chartPreviewGalleries } from '../lib/ribbon/chart-galleries.tsx';
import {
  colorPaletteLabel,
  quickLayoutTooltips,
} from '../lib/ribbon/chart-design-galleries.tsx';
import { paletteStripColors } from '../lib/contextual-actions.ts';
import { englishResources } from '../lib/resources.ts';
import { resolveText } from '../lib/resolve.ts';

Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });

function fixture(host: HTMLElement, workbook: GC.Spread.Sheets.Workbook) {
  const listeners = new Set<() => void>();
  let version = 0;
  return {
    host,
    resources: englishResources,
    getWorkbook: () => workbook,
    getConfig: () => ({ ribbon: { panels: [] } }),
    getCommand: () => undefined,
    openMenu: null as RibbonMenuState | null,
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

describe('Ant Design ribbon chart galleries', () => {
  let host: HTMLDivElement;
  let root: ReturnType<typeof createRoot>;
  let workbook: GC.Spread.Sheets.Workbook;
  let designer: ReturnType<typeof fixture>;
  let nonce = 0;

  const open = (command: string): void =>
    act(() => {
      designer.openMenu = {
        command,
        anchor: new DOMRect(40, 20, 40, 20),
        level: 0,
        nonce: ++nonce,
      };
      designer.invalidate();
    });
  const items = (role: string): HTMLButtonElement[] => [
    ...host.querySelectorAll<HTMLButtonElement>(`button[role="${role}"]`),
  ];
  const choose = (role: string, label: string): void => {
    const button = items(role).find(
      (element) => element.getAttribute('aria-label') === label,
    );
    expect(button, label).toBeDefined();
    act(() => button!.click());
    expect(designer.openMenu).toBeNull();
  };

  beforeEach(() => {
    host = document.createElement('div');
    document.body.append(host);
    workbook = new GC.Spread.Sheets.Workbook();
    designer = fixture(host, workbook);
    root = createRoot(host);
    // The fixture implements the subset of DesignerApi consumed by RibbonMenu.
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

  for (const [command, spec] of Object.entries(chartPreviewGalleries)) {
    it(`keeps localized options and dispatch for ${command}`, () => {
      open(command);
      const expected = spec.sections.flatMap((section) => section.items);
      // Same resource lookup as the gallery; compare every label and command id in order.
      const labels = expected.map((name) =>
        resolveText(
          `\${res.ribbon.insert.chartTypes.${name}}`,
          englishResources,
        ),
      );
      expect(
        items('menuitem').map((button) => button.getAttribute('aria-label')),
      ).toEqual(labels);
      expect(items('menuitem').map((button) => button.dataset.command)).toEqual(
        expected.map((name) => `ribbon.${name}`),
      );
      expect(
        items('menuitem').every(
          (button) => button.querySelector('svg') !== null,
        ),
      ).toBe(true);
      choose('menuitem', labels[labels.length - 1]);
      const selected = expected[expected.length - 1];
      expect(designer.executeCommand).toHaveBeenCalledExactlyOnceWith(
        selected,
        selected,
      );
    });
  }

  it('preserves layout indices, tooltip details and both command paths', () => {
    open('quickLayout');
    expect(
      items('option').map((button) => button.getAttribute('aria-label')),
    ).toEqual(Array.from({ length: 10 }, (_, index) => `Layout${index + 1}`));
    expect(items('option')[5].title).toBe(quickLayoutTooltips[5]);
    choose('option', 'Layout6');
    expect(designer.executeCommand).toHaveBeenLastCalledWith(
      'quickLayout',
      'quickLayoutListContent',
      6,
    );
    open('quickLayoutListContent');
    choose('option', 'Layout10');
    expect(designer.executeCommand).toHaveBeenLastCalledWith(
      'quickLayout',
      'quickLayoutListContent',
      10,
    );
  });

  it('keeps the style preview values and dismisses on selection or Escape', () => {
    open('chartStyle');
    expect(items('option').map((button) => button.dataset.value)).toEqual(
      Array.from({ length: 6 }, (_, index) => `style${index}`),
    );
    choose('option', 'style6');
    expect(designer.executeCommand).toHaveBeenCalledExactlyOnceWith(
      'chartStyle',
      'chartStyle',
      6,
    );
    open('chartStyle');
    act(() =>
      document.dispatchEvent(
        new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }),
      ),
    );
    expect(designer.openMenu).toBeNull();
    expect(designer.executeCommand).toHaveBeenCalledTimes(1);
  });

  it('contains the large style gallery within a narrow host', () => {
    vi.spyOn(host, 'getBoundingClientRect').mockReturnValue(
      new DOMRect(0, 0, 320, 280),
    );
    open('chartStyle');
    const popup = host.querySelector<HTMLElement>('[role="menu"]');
    expect(popup?.style.width).toBe('308px');
    expect(items('option')).toHaveLength(6);
    choose('option', 'style4');
    expect(designer.executeCommand).toHaveBeenCalledExactlyOnceWith(
      'chartStyle',
      'chartStyle',
      4,
    );
  });

  it('keeps all palette keys and the resolved theme band colors', () => {
    open('changeColors');
    expect(items('menuitem').map((button) => button.dataset.value)).toEqual([
      ...Array.from({ length: 4 }, (_, index) => `colorfulPalette${index + 1}`),
      ...Array.from(
        { length: 13 },
        (_, index) => `monochromaticPalette${index + 1}`,
      ),
    ]);
    const label = colorPaletteLabel(
      'Monochromatic',
      'monochromaticPalette2',
      1,
    );
    const row = items('menuitem').find(
      (button) => button.getAttribute('aria-label') === label,
    );
    expect(row?.dataset.value).toBe('monochromaticPalette2');
    // The fixture provides the workbook needed to resolve theme-based colors.
    // As above, the fixture supplies the DesignerApi subset consumed by the color resolver.
    expect(
      [...row!.querySelectorAll('rect')].map((rect) =>
        rect.getAttribute('fill'),
      ),
    ).toEqual(
      paletteStripColors(
        designer as unknown as DesignerApi,
        'monochromaticPalette2',
      ),
    );
    choose('menuitem', label);
    expect(designer.executeCommand).toHaveBeenCalledExactlyOnceWith(
      'changeColors',
      'changeColors',
      'monochromaticPalette2',
    );
  });
});
