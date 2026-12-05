// @vitest-environment jsdom
import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { DesignerContext } from '../lib/store.ts';
import type { DesignerApi } from '../lib/designer-api.ts';
import type { CommandState } from '../lib/types.ts';
import { Tooltip } from '../lib/native-tooltip.tsx';
import {
  InlineGalleryFrame,
  INLINE_GALLERY_STEP,
} from '../lib/ribbon/gallery-controls/InlineGalleryFrame.tsx';
import { ShapeStylesGallery } from '../lib/ribbon/gallery-controls/ShapeStylesGallery.tsx';

Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });
Object.defineProperty(HTMLCanvasElement.prototype, 'getContext', {
  value: () => null,
  configurable: true,
});

function fixture() {
  const states: Record<string, CommandState> = {};
  return {
    states,
    resources: {},
    openMenu: null,
    _menuOwner: null,
    getCommand: () => undefined,
    getCommandState: (name: string) => states[name] ?? {},
    executeCommand: vi.fn(),
    invalidate: vi.fn(),
    subscribe: () => () => undefined,
    getVersion: () => 0,
  };
}

describe('inline ribbon galleries', () => {
  let host: HTMLElement;
  let root: ReturnType<typeof createRoot>;
  let designer: ReturnType<typeof fixture>;
  const render = (node: React.ReactNode): void =>
    act(() =>
      root.render(
        React.createElement(
          DesignerContext.Provider,
          { value: designer as unknown as DesignerApi },
          node,
        ),
      ),
    );
  const button = (selector: string): HTMLButtonElement =>
    host.querySelector<HTMLButtonElement>(selector)!;
  const listOffset = (): number =>
    -parseFloat(
      host.querySelector<HTMLElement>('.gc-inline-gallery-list')!.style
        .marginTop || '0',
    );
  beforeEach(() => {
    host = document.createElement('div');
    document.body.append(host);
    root = createRoot(host);
    designer = fixture();
  });
  afterEach(() => {
    act(() => root.unmount());
    host.remove();
  });

  it('scrolls one row per press, disables the buttons at both ends and stops at the end of the list', () => {
    render(
      React.createElement(InlineGalleryFrame, {
        width: 150,
        contentHeight: 198,
        className: 'gc-test-gallery',
        showAll: React.createElement('button', { type: 'button' }, 'all'),
        children: React.createElement('div', null, 'tiles'),
      }),
    );
    expect(button('.gc-preview-up-button').disabled).toBe(true);
    expect(button('.gc-preview-down-button').disabled).toBe(false);
    act(() => button('.gc-preview-down-button').click());
    expect(listOffset()).toBe(INLINE_GALLERY_STEP);
    expect(button('.gc-preview-up-button').disabled).toBe(false);
    act(() => button('.gc-preview-down-button').click());
    act(() => button('.gc-preview-down-button').click());
    expect(listOffset()).toBe(132);
    expect(button('.gc-preview-down-button').disabled).toBe(true);
    act(() => button('.gc-preview-up-button').click());
    expect(listOffset()).toBe(66);
  });

  it('shows three rows of seven style tiles that run their own command and honour the command state', () => {
    designer.states.shapeStyle3 = { enabled: false };
    render(React.createElement(ShapeStylesGallery));
    const tiles = [
      ...host.querySelectorAll<HTMLButtonElement>('.shape-style-preview-item'),
    ];
    expect(tiles).toHaveLength(21);
    expect(tiles.map((tile) => tile.textContent)).toEqual(
      Array(21).fill('Abc'),
    );
    expect(tiles[2].disabled).toBe(true);
    act(() => button('[data-command="ribbon.shapeStyle9"]').click());
    expect(designer.executeCommand).toHaveBeenCalledExactlyOnceWith(
      'shapeStyle9',
      'shapeStyle9',
    );
    expect(
      button('[data-command="ribbon.shapeStylesMore"]').getAttribute(
        'aria-haspopup',
      ),
    ).toBe('true');
  });
});

describe('native tooltip', () => {
  it('puts the caption in a native title and keeps a title the control already has', () => {
    const host = document.createElement('div');
    const root = createRoot(host);
    act(() =>
      root.render(
        React.createElement(
          'div',
          null,
          React.createElement(Tooltip, {
            title: 'Bold',
            children: React.createElement('button', {
              type: 'button',
              id: 'plain',
            }),
          }),
          React.createElement(Tooltip, {
            title: 'Bold',
            children: React.createElement('button', {
              type: 'button',
              id: 'own',
              title: 'Own',
            }),
          }),
          React.createElement(Tooltip, {
            title: '',
            children: React.createElement('button', {
              type: 'button',
              id: 'empty',
            }),
          }),
        ),
      ),
    );
    expect(host.querySelector('#plain')?.getAttribute('title')).toBe('Bold');
    expect(host.querySelector('#own')?.getAttribute('title')).toBe('Own');
    expect(host.querySelector('#empty')?.hasAttribute('title')).toBe(false);
    act(() => root.unmount());
  });
});
