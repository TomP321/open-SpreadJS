import { expect, it } from 'vitest';
import { GC } from '@mescius/spread-sheets';

it('registers Italian resources on import and exposes the five public exports', async () => {
  const cultures = GC.Spread.Common.CultureManager;
  const languages = GC.Spread.CalcEngine.LanguagePackages;
  cultures.culture('en-us');
  languages.languagePackages('');
  const originalCulture = cultures.getCultureInfo('it-it');

  try {
    // Import only after clearing the language to prove automatic registration.
    const entry = await import('@sheetsmith/spread-sheets-resources-it');
    expect(Object.keys(entry).sort()).toEqual([
      'culture',
      'cultureDisplayName',
      'cultureName',
      'registerItalian',
      'resources',
    ]);
    const {
      culture,
      cultureDisplayName,
      cultureName,
      registerItalian,
      resources,
    } = entry;

    expect(cultureName).toBe('it-it');
    expect(cultureDisplayName).toBe('it-IT');
    expect(culture).toMatchObject({
      id: 1040,
      DateTimeFormat: { shortDatePattern: 'dd/MM/yyyy' },
      NumberFormat: { numberDecimalSeparator: ',', currencySymbol: '€' },
    });
    expect(resources).toMatchObject({
      contextMenu: { 'gc.spread.copy': 'Copia' },
    });
    expect(cultures.getCultureInfo(cultureDisplayName)).toBe(originalCulture);
    expect(cultures.getResources(cultureName)).toMatchObject(resources);
    expect(cultures.culture()).toBe('en-US');
    expect(languages.languagePackages()).toBe('it');

    cultures.culture(cultureName);
    const workbook = new GC.Spread.Sheets.Workbook();
    try {
      const sheet = workbook.getActiveSheet();
      sheet.setValue(0, 0, 1);
      sheet.setFormula(1, 0, '=SOMMA(A1;1,5)');
      expect(sheet.getValue(1, 0)).toBe(2.5);
      expect(sheet.getFormula(1, 0)).toBe('SOMMA(A1;1,5)');
      expect(
        cultures.getCultureInfo(cultureName).NumberFormat.currencySymbol,
      ).toBe('€');

      languages.languagePackages('');
      expect(sheet.getFormula(1, 0)).toBe('SUM(A1,1.5)');
      expect(sheet.getValue(1, 0)).toBe(2.5);
      expect(cultures.culture()).toBe(cultureDisplayName);

      expect(registerItalian(GC)).toBe(true);
      expect(languages.languagePackages()).toBe('it');
      expect(cultures.getCultureInfo(cultureName)).toBe(originalCulture);
    } finally {
      workbook.destroy();
    }
  } finally {
    cultures.culture('en-us');
    languages.languagePackages('');
  }
});
