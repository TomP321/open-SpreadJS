// @vitest-environment jsdom
import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { RibbonTabArrows } from '../lib/ribbon/shell/RibbonTabArrows.tsx';
import {
  TAB_ROW_OFFSET_PROPERTY,
  TAB_ROW_STEP,
  scrollTabRow,
  syncTabRowArrows,
} from '../lib/ribbon/shell/tab-row-scroll.ts';

Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });

/** A tab row as the Ribbon renders it; jsdom has no layout, so the sizes are stubbed. */
function tabRow(
  listWidth: number,
  windowWidth: number,
): { nav: HTMLElement; list: HTMLElement } {
  const nav = document.createElement('div');
  nav.className = 'ant-tabs-nav';
  const wrap = document.createElement('div');
  wrap.className = 'ant-tabs-nav-wrap';
  const list = document.createElement('div');
  wrap.append(list);
  nav.append(wrap);
  document.body.append(nav);
  Object.defineProperty(list, 'offsetWidth', {
    value: listWidth,
    configurable: true,
  });
  Object.defineProperty(wrap, 'clientWidth', { value: windowWidth });
  return { nav, list };
}

const offset = (nav: HTMLElement): number =>
  Number.parseFloat(nav.style.getPropertyValue(TAB_ROW_OFFSET_PROPERTY));

describe('ribbon tab row scrolling (reference: arrows scroll the row, no list of hidden tabs)', () => {
  afterEach(() => {
    document.body.innerHTML = '';
  });

  it('moves the row by 63px per click, clamps at both ends and publishes which arrows to show', () => {
    const { nav } = tabRow(1000, 600);
    syncTabRowArrows(nav);
    expect([nav.dataset.scrollLeft, nav.dataset.scrollRight]).toEqual([
      'false',
      'true',
    ]);
    scrollTabRow(nav, 1);
    expect(offset(nav)).toBe(TAB_ROW_STEP);
    expect(TAB_ROW_STEP).toBe(63);
    expect([nav.dataset.scrollLeft, nav.dataset.scrollRight]).toEqual([
      'true',
      'true',
    ]);
    for (let i = 0; i < 10; i++) scrollTabRow(nav, 1);
    expect(offset(nav)).toBe(400);
    expect([nav.dataset.scrollLeft, nav.dataset.scrollRight]).toEqual([
      'true',
      'false',
    ]);
    for (let i = 0; i < 10; i++) scrollTabRow(nav, -1);
    expect(offset(nav)).toBe(0);
    expect([nav.dataset.scrollLeft, nav.dataset.scrollRight]).toEqual([
      'false',
      'true',
    ]);
  });

  it('keeps the offset inside the row when the window grows', () => {
    const { nav, list } = tabRow(1000, 600);
    for (let i = 0; i < 10; i++) scrollTabRow(nav, 1);
    expect(offset(nav)).toBe(400);
    Object.defineProperty(list, 'offsetWidth', { value: 700 });
    syncTabRowArrows(nav);
    expect(offset(nav)).toBe(100);
  });

  it('shows no arrow when every tab fits', () => {
    const { nav } = tabRow(500, 600);
    syncTabRowArrows(nav);
    expect([nav.dataset.scrollLeft, nav.dataset.scrollRight]).toEqual([
      'false',
      'false',
    ]);
  });

  describe('RibbonTabArrows', () => {
    let root: ReturnType<typeof createRoot>;
    let row: ReturnType<typeof tabRow>;
    beforeEach(() => {
      row = tabRow(1000, 600);
      const slot = document.createElement('div');
      row.nav.append(slot);
      root = createRoot(slot);
      act(() => root.render(React.createElement(RibbonTabArrows)));
    });
    afterEach(() => {
      act(() => root.unmount());
    });

    it('wires the two arrows to the row and reads the initial state', () => {
      expect(row.nav.dataset.scrollRight).toBe('true');
      const right = row.nav.querySelector<HTMLElement>(
        '.gc-designer-ribbon-scrollbar-arrow-r',
      )!;
      const left = row.nav.querySelector<HTMLElement>(
        '.gc-designer-ribbon-scrollbar-arrow-l',
      )!;
      act(() => right.click());
      expect(offset(row.nav)).toBe(TAB_ROW_STEP);
      expect(row.nav.dataset.scrollLeft).toBe('true');
      act(() => left.click());
      expect(offset(row.nav)).toBe(0);
      expect(row.nav.dataset.scrollLeft).toBe('false');
    });
  });
});
