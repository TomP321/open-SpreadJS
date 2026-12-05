/**
 * TASK 149 combo/label parity pins. The lists were read from the trial through the public DOM of
 * apps/designer-compare `?side=official&platform=win` (enum battery dumps `.probe/t149/enum-*-official.json`,
 * key cited per expectation). These are the option sets every dialog combo must offer.
 */
import { describe, expect, it } from 'vitest';
import { BUTTON_COMMANDS, IMAGE_TYPES } from '../lib/dialogs/FormatDialog.tsx';
import {
  CF_SCALE_TYPE_OPTIONS,
  CF_SCALE_TYPES,
} from '../lib/dialogs/ConditionalFormattingDialogs.tsx';
import { hfPresets } from '../lib/dialogs/InsertDialogs.tsx';
import { PAPER_ITEMS } from '../lib/page-setup.ts';
import { cultureDateLabel } from '../lib/dialogs/InsertDialogs.tsx';
import { nameFilters } from '../lib/defined-names.ts';
import { fontSizes } from '../lib/commands/style-actions.ts';

describe('Format Cells / Cell Button combos (enum/format-cells Cell Button)', () => {
  it('Image Type offers the trial 16 entries with trial spellings', () => {
    expect(IMAGE_TYPES.map((item) => item.text)).toEqual([
      'Custom',
      'Clear',
      'Cancel',
      'Ok',
      'Dropdown',
      'Ellipsis',
      'Left',
      'Right',
      'Plus',
      'Minus',
      'Undo',
      'Redo',
      'Search',
      'Separator',
      'SpinLeft',
      'SpinRight',
    ]);
  });
  it('Command offers the trial 14 cell-type commands, not the whole command table', () => {
    expect(BUTTON_COMMANDS).toEqual([
      'Color Picker',
      'DateTime Picker',
      'Time  Picker',
      'Calculator',
      'Month  Picker',
      'List',
      'Slider',
      'WorkflowList',
      'MultiColumn List',
      'Ok',
      'Cancel',
      'Clear',
      'Undo',
      'Redo',
    ]);
    expect(BUTTON_COMMANDS.length).toBeLessThan(20); // the broken variant listed all 737 ribbon commands
  });
});

describe('Conditional Formatting (enum/cf-new, enum/cf-manage)', () => {
  const label = (value: number): string =>
    String(
      CF_SCALE_TYPES.find((item) => item.value === value)?.label ?? `?${value}`,
    );
  it('the New Rule Type combo is role-dependent like the trial', () => {
    expect(CF_SCALE_TYPE_OPTIONS.min.map(label)).toEqual([
      'Lowest Value',
      'Number',
      'Percent',
      'Formula',
      'Percentile',
    ]);
    expect(CF_SCALE_TYPE_OPTIONS.mid.map(label)).toEqual([
      'Number',
      'Percent',
      'Formula',
      'Percentile',
    ]);
    expect(CF_SCALE_TYPE_OPTIONS.max.map(label)).toEqual([
      'Highest Value',
      'Number',
      'Percent',
      'Formula',
      'Percentile',
    ]);
  });
});

describe('Page Setup (enum/page-setup Page + Header/Footer)', () => {
  it('the paper combo carries all 10 trial entries including the JIS sizes', () => {
    expect(PAPER_ITEMS.map((item) => item.text)).toEqual([
      'Letter',
      'Tabloid',
      'Legal',
      'Statement',
      'Executive',
      'A3',
      'A4',
      'A5',
      'B4 (JIS)',
      'B5 (JIS)',
    ]);
  });
  it('Header/Footer combos offer the 12 trial presets (sheet name and today follow the workbook)', () => {
    const labels = hfPresets('Data', '11/30/2026').map(
      (preset) => preset.label,
    );
    expect(labels).toEqual([
      '(none)',
      'Page 1',
      'Page 1 of ?',
      'Data',
      'Confidential,11/30/2026,Page 1',
      'Workbook',
      'Data,Page 1',
      'Data,Confidential,Page 1',
      'Workbook,Page 1',
      'Page 1,Data',
      'Page 1,11/30/2026',
      'Prepared by 11/30/2026,Page 1',
    ]);
    expect(
      hfPresets('Sheet9', '1/2/2026').map((preset) => preset.label),
    ).toContain('Sheet9,Confidential,Page 1'); // presets react to the active sheet name
  });
  it('the preset date label follows the culture short date pattern (enum-it/page-setup)', () => {
    const date = new Date(2026, 11, 1); // 1 December 2026
    const gcEn = {
      Spread: {
        Common: {
          CultureManager: {
            culture: () => 'en-US',
            cultureInfo: () => ({
              DateTimeFormat: { shortDatePattern: 'M/d/yyyy' },
            }),
          },
        },
      },
    };
    const gcIt = {
      Spread: {
        Common: {
          CultureManager: {
            culture: () => 'it-IT',
            cultureInfo: () => ({
              DateTimeFormat: { shortDatePattern: 'dd/MM/yyyy' },
            }),
          },
        },
      },
    };
    expect(cultureDateLabel(gcEn, date)).toBe('12/1/2026');
    expect(cultureDateLabel(gcIt, date)).toBe('01/12/2026');
    expect(cultureDateLabel(undefined, date)).toBe('12/1/2026');
  });
});

describe('Name Manager filter + Padding font sizes (enum/name-manager, enum/format-cells Padding)', () => {
  it('the filter popup lists exactly the 7 trial entries (the closed field shows the placeholder, not a row)', () => {
    expect(nameFilters.map(([, label]) => label)).toEqual([
      'Clear Filter',
      'Name Scoped to Workbook',
      'Name Scoped to Worksheet',
      'Name With Errors',
      'Name Without Errors',
      'Defined Names',
      'Table Names',
    ]);
  });
  it('the font size list contains 26 like the trial combo', () => {
    expect(fontSizes).toEqual([
      8, 9, 10, 11, 12, 14, 16, 18, 20, 24, 26, 28, 36, 48, 72,
    ]);
  });
});
