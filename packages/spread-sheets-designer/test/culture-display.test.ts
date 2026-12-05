import { describe, expect, it } from 'vitest';
import { GC } from '@mescius/spread-sheets';
import dayjs from 'dayjs';
import {
  cultureDateLabel,
  culturePercentLabel,
} from '../lib/dialogs/culture-display.ts';
import { hfPresets } from '../lib/dialogs/InsertDialogs.tsx';

describe('dialog culture display', () => {
  it('uses the active workbook culture without changing print tokens', () => {
    const manager = GC.Spread.Common.CultureManager;
    const previous = manager.culture();
    const date = dayjs('2026-12-01T00:30:00');
    try {
      manager.culture('en-US');
      expect(cultureDateLabel(GC, date)).toBe('12/1/2026');
      manager.culture('it-it');
      const localized = cultureDateLabel(GC, date);
      expect(localized).toBe('01/12/2026');
      expect(hfPresets('Data', localized)).toContainEqual({
        label: 'Confidential,01/12/2026,Page 1',
        left: 'Confidential',
        center: '&D',
        right: 'Page &P',
      });
      manager.culture('ja-JP');
      expect(cultureDateLabel(GC, date)).toBe('2026/12/01');
    } finally {
      manager.culture(previous);
    }
  });

  it('keeps the local calendar day at midnight and preserves literal culture separators', () => {
    const gc = {
      Spread: {
        Common: {
          CultureManager: {
            culture: () => 'custom',
            getCultureInfo: () => ({
              DateTimeFormat: { shortDatePattern: 'yyyy年MM月dd日' },
            }),
          },
        },
      },
    };
    const date = new Date(2024, 1, 29, 0, 5);
    expect(cultureDateLabel(gc, date)).toBe('2024年02月29日');
    expect(cultureDateLabel(undefined, date)).toBe('2/29/2024');
  });

  it('formats zoom percentages for the active locale and falls back for unknown locale names', () => {
    const gc = (name: string) => ({
      Spread: { Common: { CultureManager: { culture: () => name } } },
    });
    expect(culturePercentLabel(gc('en-US'), 75)).toBe('75%');
    expect(culturePercentLabel(gc('fr-FR'), 75)).toBe('75\u00a0%');
    expect(culturePercentLabel(gc('invalid_locale'), 75)).toBe('75%');
    expect(culturePercentLabel(undefined, 200)).toBe('200%');
  });
});
