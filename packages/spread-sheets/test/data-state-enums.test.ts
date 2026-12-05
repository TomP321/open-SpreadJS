import { expect, it } from 'vitest';
import { Data } from '../lib/main.ts';

it('preserves public state, direction and area codes in view style-rule metadata', async () => {
  const view = new Data.DataManager()
    .addTable('items', { data: [{ quantity: 2 }] })
    .addView('detail');
  await view.fetch();
  const style = { backColor: 'red' };
  view.addStyleRule('pending', style, {
    state: Data.RowColumnStates.dirty | Data.RowColumnStates.updated,
    direction: Data.StateRuleDirection.row,
    area: Data.ViewArea.viewport,
  });
  expect(view.getStyleRule('pending')).toEqual({
    style,
    rule: { state: 320, direction: 1, area: 3 },
  });
  view.addStyleRule('header', style, {
    state: Data.RowColumnStates.readonly,
    direction: Data.StateRuleDirection.column,
    area: Data.ViewArea.colHeader,
  });
  expect(view.getStyleRule('header')).toEqual({
    style,
    rule: { state: 4, direction: 2, area: 1 },
  });
  expect(view.getRowData(0)).toEqual({ quantity: 2 });
  view.removeStyleRule('pending');
  expect(view.getStyleRule('pending')).toBeUndefined();
});
