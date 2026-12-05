import { expect, it } from 'vitest';
import * as GC from '@mescius/spread-sheets';
import * as languageAddon from '@sheetsmith/spread-sheets-languagepackages';

const languages = GC.Spread.CalcEngine.LanguagePackages;

it('exposes a side-effect-only entry and localizes formulas through the typed core', () => {
  expect(Object.keys(languageAddon)).toEqual([]);
  expect(languages.languagePackages()).toBeUndefined();

  const workbook = new GC.Spread.Sheets.Workbook();
  try {
    expect(languages.languagePackages('it')).toBe('it');

    const sheet = workbook.getActiveSheet();
    sheet.setValue(0, 0, 1);
    sheet.setFormula(1, 0, '=SOMMA(A1;1,5)');
    expect(sheet.getValue(1, 0)).toBe(2.5);
    expect(sheet.getFormula(1, 0)).toBe('SOMMA(A1;1,5)');

    expect(languages.languagePackages('de')).toBeUndefined();
    expect(languages.languagePackages()).toBe('it');

    expect(languages.languagePackages('')).toBeUndefined();
    expect(languages.languagePackages()).toBeUndefined();
    expect(sheet.getFormula(1, 0)).toBe('SUM(A1,1.5)');
    expect(sheet.getValue(1, 0)).toBe(2.5);
  } finally {
    workbook.destroy();
    languages.languagePackages('');
  }
});
