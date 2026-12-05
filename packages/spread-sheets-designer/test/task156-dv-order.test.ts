/* eslint-disable @typescript-eslint/no-explicit-any */
/**
 * TASK 156 item 7 (`.probe/t157/k15.mjs`, live DV dialog, both sides): the trial's Settings-tab
 * DOM order is `Allow → Data → Ignore Blank [+ In-cell dropdown] → (value fields)` for EVERY
 * Allow kind — e.g. List reads `Allow: List Data: between Ignore Blank In-cell dropdown Source:`
 * and Whole number `Allow: Whole number Data: between Ignore Blank Minimum: Maximum:`.
 * (Ours emitted the fields before the checkboxes; the checkbox column is absolutely positioned,
 * so this is DOM order only — the paint is unchanged.) The Allow combo must also show all seven
 * 28 px options without clipping (`.probe/t157/k17.mjs`: the trial exposes `Custom` topmost; our
 * old 180 px list cap pushed it under the dialog panel).
 */
import { describe, expect, it } from 'vitest';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { GC } from '@mescius/spread-sheets';
import { ValidationCriteria } from '../lib/dialogs/DialogHost.tsx';
import { englishResources } from '../lib/resources.ts';

const designer: any = {
  gc: GC,
  resources: englishResources,
  getWorkbook: () => null,
  invalidate: () => undefined,
};

function text(data: Record<string, unknown>): string {
  const html = renderToStaticMarkup(
    React.createElement(ValidationCriteria, {
      designer,
      data,
      update: () => undefined,
    } as any),
  );
  return html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ');
}

describe('TASK 156 DV Settings DOM order (trial innerText parity)', () => {
  it('List: checkboxes sit between the Data combo and Source', () => {
    const t = text({ validationType: 'List', operator: 6 });
    expect(t.indexOf('Ignore Blank')).toBeGreaterThan(t.indexOf('Data:'));
    expect(t.indexOf('In-cell dropdown')).toBeLessThan(t.indexOf('Source:'));
    expect(t.indexOf('Ignore Blank')).toBeLessThan(
      t.indexOf('In-cell dropdown'),
    );
  });
  it('Whole number and Text length: Ignore Blank precedes Minimum/Maximum', () => {
    for (const kind of ['Whole number', 'Decimal', 'Text length']) {
      const t = text({ validationType: kind, operator: 6 });
      expect(t.indexOf('Ignore Blank')).toBeLessThan(t.indexOf('Minimum:'));
      expect(t.indexOf('Minimum:')).toBeLessThan(t.indexOf('Maximum:'));
    }
  });
  it('Date uses Start/End Date after the checkbox; Custom shows Formula', () => {
    const date = text({ validationType: 'Date', operator: 6 });
    expect(date.indexOf('Ignore Blank')).toBeLessThan(
      date.indexOf('Start Date:'),
    );
    const custom = text({ validationType: 'Custom', operator: 6 });
    expect(custom).toContain('Formula:');
    expect(custom.indexOf('Ignore Blank')).toBeLessThan(
      custom.indexOf('Formula:'),
    );
  });
});
