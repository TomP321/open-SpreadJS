/* TASK 122: Italian number/date display and label-fit layout.
 * - Status-bar Sum/Average and the Format Cells General/Text samples follow the
 *   active culture's decimal separator (official: `Sum: 1236568,391` under it-IT).
 * - The ribbon's long Italian captions fit via min-content (no clipped words, no
 *   soft hyphens); the CSS rule is scoped so English sizes are untouched.
 */
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { GC } from '@mescius/spread-sheets';
import { statusNumber, cultureDecimalSeparator } from '../lib/status-bar.tsx';
import { plainNumberText } from '../lib/dialogs/FormatDialog.tsx';

describe('culture-aware number text (TASK 122)', () => {
  it('statusNumber keeps the plain 10-significant-digit format without a separator', () => {
    expect(statusNumber(153.33333333333334)).toBe('153.3333333');
    expect(statusNumber(1234568.391)).toBe('1234568.391');
  });
  it('statusNumber re-points the decimal separator for the it-IT culture (no grouping, like the official bar)', () => {
    expect(statusNumber(1234568.391, ',')).toBe('1234568,391');
    expect(statusNumber(618284.1955, ',')).toBe('618284,1955');
    expect(statusNumber(1e21, ',')).toBe('1e+21');
  });
  it('cultureDecimalSeparator reports the CultureManager culture', () => {
    const previous = GC.Spread.Common.CultureManager.culture();
    try {
      GC.Spread.Common.CultureManager.culture('it-it');
      expect(cultureDecimalSeparator({ gc: GC })).toBe(',');
      GC.Spread.Common.CultureManager.culture('en-us');
      expect(cultureDecimalSeparator({ gc: GC })).toBe('.');
    } finally {
      GC.Spread.Common.CultureManager.culture(previous);
    }
  });
  it('plainNumberText formats General/Text samples with the culture separator', () => {
    expect(plainNumberText(1234567.891, ',')).toBe('1234567,891');
    expect(plainNumberText(1234567.891, '.')).toBe('1234567.891');
    expect(plainNumberText(42, ',')).toBe('42');
    expect(plainNumberText('Region', ',')).toBe('Region');
    expect(plainNumberText('', ',')).toBe('');
  });
});

describe('Italian label-fit layout (TASK 122)', () => {
  const css = readFileSync(
    fileURLToPath(new URL('../lib/styles.css', import.meta.url)),
    'utf8',
  );
  it.each([
    'ribbon.orientation',
    'ribbon.formulaMathTrig',
    'ribbon.templateDesignMode',
  ])(
    'the big-command %s widens to min-content instead of clipping the word',
    (command) => {
      expect(css).toContain(
        `.gc-designer-ribbon-list-large[data-command="${command}"]`,
      );
    },
  );
  it('the widening rule carries min-width:min-content only (no max-width override)', () => {
    const block = css.slice(css.indexOf('TASK 122: Italian captions'));
    const rule = block.slice(
      0,
      block.indexOf('min-width: min-content; }') + 30,
    );
    expect(rule).toContain('min-width: min-content;');
    expect(rule).not.toContain('max-width');
  });
});
