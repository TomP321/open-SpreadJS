import { expect, it } from 'vitest';
import { GC } from '../lib/main.ts';
import { cellTypeFromJSON } from '../lib/features/cell-types.ts';

const { CellTypes } = GC.Spread.Sheets;

it('resolves ComboBox display text using the public value-mode enum', () => {
  const combo = new CellTypes.ComboBox();
  combo.items([
    { text: 'Open', value: 'O' },
    { text: 'Closed', value: 'C' },
  ]);
  combo.editorValueType(CellTypes.EditorValueType.text);
  expect(combo.displayText('O')).toBe('O');
  combo.editorValueType(CellTypes.EditorValueType.index);
  expect(combo.displayText(0)).toBe('Open');
  expect(combo.displayText(3)).toBe('');
  combo.editorValueType(CellTypes.EditorValueType.value);
  expect(combo.displayText('C')).toBe('Closed');
  expect(combo.displayText('unknown')).toBe('unknown');
});

it('round-trips in-cell picture settings through the registered cell type', () => {
  const picture = new CellTypes.Picture();
  picture.src('image.png');
  picture.altText('Preview');
  picture.stretch(3);
  picture.keepAspect(false);
  const json = picture.toJSON();
  expect(json).toMatchObject({
    typeName: '15',
    src: 'image.png',
    altText: 'Preview',
    stretch: 3,
    keepAspect: false,
  });
  const restored = cellTypeFromJSON(json);
  expect(restored).toBeInstanceOf(CellTypes.Picture);
  if (!(restored instanceof CellTypes.Picture))
    throw new Error('Expected a picture cell type');
  expect(restored.src()).toBe('image.png');
  expect(restored.altText()).toBe('Preview');
  expect(restored.stretch()).toBe(3);
  expect(restored.keepAspect()).toBe(false);
});
