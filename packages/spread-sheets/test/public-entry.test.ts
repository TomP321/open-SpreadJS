import { expect, it } from 'vitest';
import {
  GC,
  Data,
  Pivot,
  Spread,
  blocksToText,
  designerSerializationMode,
  userColor,
} from '../lib/main.ts';
import { setDesignerSerializationMode } from '../lib/serialization-mode.ts';

it('uses the named namespaces to construct and calculate a workbook and manage data', () => {
  expect(Spread).toBe(GC.Spread);
  expect(Data).toBe(GC.Data);
  expect(Pivot).toBe(GC.Pivot);
  expect(Pivot).toBe(Spread.Pivot);
  const workbook = new Spread.Sheets.Workbook();
  try {
    const sheet = workbook.getActiveSheet();
    sheet.setValue(0, 0, 3);
    sheet.setFormula(0, 1, '=A1+2');
    expect(sheet.getValue(0, 1)).toBe(5);
    const dataManager = new Data.DataManager();
    expect(dataManager.tables).toEqual({});
  } finally {
    workbook.destroy();
  }
});

it('reports the current serialization mode', () => {
  const initial = designerSerializationMode();
  try {
    setDesignerSerializationMode(true);
    expect(designerSerializationMode()).toBe(true);
    setDesignerSerializationMode(false);
    expect(designerSerializationMode()).toBe(false);
  } finally {
    setDesignerSerializationMode(initial);
  }
});

it('assigns a stable CSS color to each user', () => {
  const color = userColor('public-entry-first');
  expect(color).toMatch(/^#[0-9a-f]{6}$/i);
  expect(userColor('public-entry-second')).not.toBe(color);
  expect(userColor('public-entry-first')).toBe(color);
});

it('flattens reply blocks in order with a fallback for unknown mentions', () => {
  const { ContentType } = Spread.Sheets.ThreadedComments;
  expect(
    blocksToText([
      { type: ContentType.text, value: 'Hi ' },
      { type: ContentType.mention, userId: 'unknown-user-public-entry' },
      { type: ContentType.text, value: ' — ' },
      { type: ContentType.link, href: 'https://example.test', text: 'details' },
    ]),
  ).toBe('Hi @unknown-user-public-entry — details');
  expect(blocksToText([])).toBe('');
});
