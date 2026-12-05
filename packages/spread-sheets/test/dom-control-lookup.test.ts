// @vitest-environment jsdom
import { expect, it } from 'vitest';
import { GC } from '../lib/main.ts';

const {
  Workbook,
  NameBox,
  FormulaPanel,
  FormulaTextBox,
  StatusBar,
  findControl,
} = GC.Spread.Sheets;

it('finds a NameBox by exact host or id and clears its registration on disposal', () => {
  const workbook = new Workbook();
  const host = document.createElement('div');
  host.id = 'name-box-lookup-test';
  document.body.append(host);
  const box = new NameBox.NameBox(host.id, workbook);
  try {
    expect(NameBox.findControl(host)).toBe(box);
    expect(NameBox.findControl(host.id)).toBe(box);
    expect(NameBox.findControl(host.querySelector('input')!)).toBeUndefined();
    expect(findControl(host)).toBeUndefined();
    expect(FormulaPanel.findControl(host)).toBeUndefined();
    expect(FormulaTextBox.findControl(host)).toBe(box);
    expect(StatusBar.findControl(host)).toBe(box);
  } finally {
    box.dispose();
    workbook.destroy();
    host.remove();
  }
  expect(NameBox.findControl(host)).toBeUndefined();
});

it('distinguishes an unregistered element from an id that cannot be resolved', () => {
  const host = document.createElement('div');
  for (const lookup of [
    NameBox.findControl,
    FormulaPanel.findControl,
    FormulaTextBox.findControl,
    StatusBar.findControl,
  ]) {
    expect(lookup(host)).toBeUndefined();
    expect(() => lookup('missing-dom-control-lookup-test')).toThrow(
      'Control host not found',
    );
  }
  expect(findControl('missing-dom-control-lookup-test')).toBeUndefined();
});
