/*
 * TASK 160 — the "DV Source field class" gap recorded by TASK 156, measured further: EVERY data
 * validation value field (List `Source:`, Custom `Formula:`, the between/single `Minimum:`/
 * `Maximum:`/`Value:` pair) is the trial's range-select widget family, not a plain dialog input.
 * Live DOM probe on apps/designer-compare `?side=official` (`.probe/t160/dv-official-fields.json`,
 * Allow=Whole number / List): `div.gc-range-select` 400x28 at x=365 containing
 * `input.range-input` 374x16 (aria-label = the DIALOG TITLE "Data Validation", per the TASK 152
 * aria pattern) plus `div.range-select-button` 22x22 (same aria). Ours rendered a 250x24
 * `gc-dialog-input` with the FIELD label as aria. Fixed in ValidationCriteria; the boxes now
 * measure 400x28 / 374x16 / 22x22 on `?side=ours` at the trial's x/y (±0.7 px).
 */
import { describe, expect, it } from 'vitest';
import { renderToString } from 'react-dom/server';
import React from 'react';
import { GC } from '@mescius/spread-sheets';
import { Designer } from '../lib/designer.ts';
import { ValidationCriteria } from '../lib/dialogs/DialogHost.tsx';
import { englishResources } from '../lib/resources.ts';

function designer(): Designer {
  const wb = new GC.Spread.Sheets.Workbook();
  return Object.assign(Object.create(Designer.prototype), { gc: GC, getWorkbook: () => wb, invalidate: () => undefined, resources: englishResources }) as Designer;
}

const render = (data: Record<string, unknown>): string =>
  renderToString(React.createElement(ValidationCriteria, { designer: designer(), data: { dialogTitle: 'Data Validation', ...data }, update: () => undefined }));

describe('TASK 160: every DV value field is the trial range-select widget', () => {
  it('List Source: renders gc-range-select > input.range-input + range-select-button (no gc-dialog-input)', () => {
    const html = render({ validationType: 'List', operator: 6, source: '$E$4:$E$5' });
    expect(html).toContain('Source:');
    expect(html).toContain('gc-range-select');
    expect(html).toContain('range-input');
    expect(html).toContain('range-select-button');
    expect(html).not.toContain('gc-dialog-input');
    expect(html).toContain('$E$4:$E$5');
  });

  it('the range input and picker carry the DIALOG TITLE as aria-label (trial probe, not the field label)', () => {
    const html = render({ validationType: 'Whole number', operator: 6 });
    const labeled = (html.match(/aria-label="Data Validation"/g) ?? []).length;
    expect(labeled).toBe(4); // two fields x (input + button)
  });

  it('the between pair, the single-value label and Custom Formula all use the widget', () => {
    for (const data of [
      { validationType: 'Date', operator: 6 },
      { validationType: 'Text length', operator: 2 }, // "Minimum:" for greater than
      { validationType: 'Custom', operator: 6 }, // "Formula:"
    ]) {
      const html = render(data);
      expect(html).toContain('gc-range-select');
      expect(html).not.toContain('gc-dialog-input');
    }
  });
});
