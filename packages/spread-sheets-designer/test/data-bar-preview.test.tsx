// @vitest-environment jsdom
import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { DataBarGroup } from '../lib/ribbon/conditional-controls/DataBarGroup.tsx';
import { DesignerContext } from '../lib/store.ts';
import type { DesignerApi } from '../lib/designer-api.ts';
import { dataBarColors } from '../lib/ribbon/conditional-controls/conditional-gallery-data.ts';

Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });

describe('data bar preset tiles', () => {
  let host: HTMLDivElement;
  let root: ReturnType<typeof createRoot>;
  beforeEach(() => {
    host = document.createElement('div');
    document.body.append(host);
    root = createRoot(host);
    const designer = {
      executeCommand: () => undefined,
      invalidate: () => undefined,
      subscribe: () => () => undefined,
      getVersion: () => 0,
      resources: {},
      getCommand: () => undefined,
      getCommandState: () => ({}),
    };
    act(() =>
      root.render(
        React.createElement(
          DesignerContext.Provider,
          { value: designer as unknown as DesignerApi },
          React.createElement(DataBarGroup, {
            title: 'Gradient Fill',
            kind: 'gradientFill',
          }),
        ),
      ),
    );
  });
  afterEach(() => {
    act(() => root.unmount());
    host.remove();
  });

  it('references each gradient through an id without spaces, so "Light Blue" no longer falls back to black', () => {
    const gradients = [...host.querySelectorAll('linearGradient')];
    expect(gradients).toHaveLength(dataBarColors.length);
    for (const gradient of gradients)
      expect(gradient.id).toMatch(/^[A-Za-z0-9_-]+$/);
    expect(new Set(gradients.map((gradient) => gradient.id)).size).toBe(
      dataBarColors.length,
    );
    const fills = [
      ...host.querySelectorAll('svg.sd-cf-preview rect[fill^="url("]'),
    ].map((rect) => rect.getAttribute('fill')!.replace(/^url\(#|\)$/g, ''));
    for (const id of fills) expect(host.querySelector(`#${id}`)).not.toBeNull();
  });

  it('keeps the preset order of the gallery and shows the pink tile of the "Purple" preset', () => {
    expect(dataBarColors.map(([name]) => name)).toEqual([
      'Blue',
      'Green',
      'Red',
      'Orange',
      'Light Blue',
      'Purple',
    ]);
    expect(dataBarColors[5]?.[1]).toBe('#ff00a2');
  });
});
