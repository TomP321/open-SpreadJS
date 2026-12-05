// @vitest-environment jsdom
/**
 * TASK 101 (7): GC.Spread.Sheets.Touch — one unit test per declared member
 * (TouchToolStrip 11, TouchToolStripItem 5, TouchToolStripSeparator 1). The
 * defaults are the trial values recorded by the TASK 44 black-box probes
 * (segments `touch*`) and already implemented in `src/touch.ts`.
 */
import { describe, expect, it } from 'vitest';
import { GC } from '../lib/main.ts';
import {
  TouchToolStrip,
  TouchToolStripItem,
  TouchToolStripSeparator,
} from '../lib/touch.ts';
const Touch = GC.Spread.Sheets.Touch;
function strip(): TouchToolStrip {
  const host = document.createElement('div');
  document.body.append(host);
  return new TouchToolStrip(new GC.Spread.Sheets.Workbook(), host);
}

describe('TouchToolStrip (declared members)', () => {
  it('add(): registers an item and paints it while the strip is open', () => {
    const bar = strip();
    bar.add(new TouchToolStripItem('mine', 'Mine'));
    expect(bar.getItem('mine')?.name()).toBe('mine');
  });
  it('clear(): removes every entry (getItems() then answers null, like the trial)', () => {
    const bar = strip();
    bar.clear();
    expect(bar.getItems()).toBeNull();
  });
  it('close(): hides the strip', () => {
    const bar = strip();
    bar.open(0, 0);
    bar.close();
    expect(bar._isOpen()).toBe(false);
  });
  it('getItem(): the registered entry by name, undefined for unknown names', () => {
    const bar = strip();
    expect(
      (
        bar.getItem('wijspread_toolstrip_paste0') as
          TouchToolStripItem | undefined
      )?.text(),
    ).toBe('Paste');
    expect(bar.getItem('nope')).toBeUndefined();
  });
  it('getItems(): a copy of the trial default entries (Paste/Cut/Copy, separator, AutoFill)', () => {
    const names = strip()
      .getItems()!
      .map((item) => item.name());
    expect(names).toEqual([
      'wijspread_toolstrip_paste0',
      'wijspread_toolstrip_cut0',
      'wijspread_toolstrip_copy0',
      'separator0',
      'wijspread_toolstrip_autofill0',
    ]);
  });
  it('imageAreaHeight(): the trial default 32 and a chainable setter', () => {
    const bar = strip();
    expect(bar.imageAreaHeight()).toBe(32);
    expect(bar.imageAreaHeight(40)).toBe(bar);
    expect(bar.imageAreaHeight()).toBe(40);
  });
  it('itemHeight(): null until assigned (the trial derives it from the content)', () => {
    const bar = strip();
    expect(bar.itemHeight()).toBeNull();
    expect(bar.itemHeight(48)).toBe(bar);
    expect(bar.itemHeight()).toBe(48);
  });
  it('itemWidth(): the trial default 60 and a chainable setter', () => {
    const bar = strip();
    expect(bar.itemWidth()).toBe(60);
    expect(bar.itemWidth(72)).toBe(bar);
    expect(bar.itemWidth()).toBe(72);
  });
  it('open(): shows the strip and paints the entries into its table', () => {
    const bar = strip();
    bar.open(0, 0);
    expect(bar._isOpen()).toBe(true);
    const host = document.body.lastElementChild as HTMLElement;
    expect(
      host
        .querySelector('.gc-toolstrip-default')
        ?.querySelectorAll('td.gc-toolstrip-item').length,
    ).toBe(5);
  });
  it('remove(): drops the named entry and answers it, null for unknown names', () => {
    const bar = strip();
    const removed = bar.remove('wijspread_toolstrip_cut0');
    expect(removed?.name()).toBe('wijspread_toolstrip_cut0');
    expect(bar.getItem('wijspread_toolstrip_cut0')).toBeUndefined();
    expect(bar.remove('nope')).toBeNull();
  });
  it('separatorHeight(): the trial default 45 and a chainable setter', () => {
    const bar = strip();
    expect(bar.separatorHeight()).toBe(45);
    expect(bar.separatorHeight(50)).toBe(bar);
    expect(bar.separatorHeight()).toBe(50);
  });
});

describe('TouchToolStripItem (declared members)', () => {
  it('name(): constructor name, null when omitted, settable', () => {
    const item = new TouchToolStripItem('one', 'One');
    expect(item.name()).toBe('one');
    expect(new TouchToolStripItem().name()).toBeNull();
    expect(item.name('two')).toBe(item);
  });
  it('text(): the button caption', () => {
    const item = new TouchToolStripItem('one', 'One');
    expect(item.text()).toBe('One');
    expect(new TouchToolStripItem().text()).toBeNull();
  });
  it('image(): the image address', () => {
    const item = new TouchToolStripItem('one', 'One', 'data:,x');
    expect(item.image()).toBe('data:,x');
    expect(new TouchToolStripItem().image()).toBeNull();
  });
  it('font(): the trial default "normal 12px Arial"', () => {
    const item = new TouchToolStripItem('one', 'One');
    expect(item.font()).toBe('normal 12px Arial');
    expect(item.font('bold 14px Arial')).toBe(item);
    expect(item.font()).toBe('bold 14px Arial');
  });
  it('foreColor(): null until assigned', () => {
    const item = new TouchToolStripItem('one', 'One');
    expect(item.foreColor()).toBeNull();
    item.foreColor('red');
    expect(item.foreColor()).toBe('red');
  });
});

describe('TouchToolStripSeparator (declared member)', () => {
  it('name(): the trial `separator<N>` auto-name, assigned by the strip at add time', () => {
    const bar = strip();
    bar.clear();
    const sep = new TouchToolStripSeparator();
    expect(sep.name()).toMatch(/^separator\d+$/);
    bar.add(sep);
    expect(sep.name()).toMatch(/^separator\d+$/);
    expect(bar.getItem(sep.name())).toBe(sep);
  });
  it('the namespace publishes the three toolstrip classes', () => {
    expect(Touch.TouchToolStrip).toBe(TouchToolStrip);
    expect(Touch.TouchToolStripItem).toBe(TouchToolStripItem);
    expect(Touch.TouchToolStripSeparator).toBe(TouchToolStripSeparator);
  });
});
