/* eslint-disable @typescript-eslint/no-explicit-any */

export async function bootOfficial(host: HTMLElement): Promise<any> {
  // TASK 86: ?theme=dark swaps the official designer stylesheet for the official dark one
  // (harness switch only; the product itself is untouched).
  const dark = new URLSearchParams(location.search).get('theme') === 'dark';
  await import('@mescius/spread-sheets/styles/gc.spread.sheets.excel2013white.css');
  if (dark)
    await import('@mescius/spread-sheets-designer/styles/gc.spread.sheets.designer.dark.min.css');
  else
    await import('@mescius/spread-sheets-designer/styles/gc.spread.sheets.designer.light.min.css');
  const core: any = await import('@mescius/spread-sheets');
  const GC = (window as any).GC ?? core?.default ?? core;
  (window as any).GC = GC;
  // Explicit black-box reference mode for commands whose backing add-ons are
  // unavailable in Sheetsmith. Normal comparisons retain the original imports.
  if (new URLSearchParams(location.search).get('plugins') !== 'none') {
    await import('@mescius/spread-sheets-barcode');
    await import('@mescius/spread-sheets-shapes');
    await import('@mescius/spread-sheets-charts');
    await import('@mescius/spread-sheets-print');
    await import('@mescius/spread-sheets-pdf');
    await import('@mescius/spread-sheets-io');
    await import('@mescius/spread-sheets-pivot-addon');
  }
  await import('@mescius/spread-sheets-designer-resources-en');
  // TASK 149: the official Italian Designer resources package (`@mescius/spread-sheets-designer-resources-it`)
  // is not installed in this offline harness and cannot be imported statically, so `?lang=it` keeps the
  // official UI English; the Italian check therefore verifies OUR resources against the official EN structure
  // (see .probe/t149/diff-it.mjs and docs/STATUS.md "TASK 149").
  await import('@mescius/spread-sheets-designer');
  // TASK 89 black-box reference: with `?lang=it` the official calc-engine language
  // packages add-in is loaded and 'it' activated BEFORE the Designer (and its
  // workbook) is created, as the official recipe requires.
  const langIt = new URLSearchParams(location.search).get('lang') === 'it';
  if (langIt) {
    await import('@mescius/spread-sheets-languagepackages');
    GC.Spread.CalcEngine.LanguagePackages.languagePackages('it');
    // TASK 117: a real Italian user's app also registers + activates the it-IT
    // culture (that is what @mescius/spread-sheets-resources-it does; that
    // package is not installed here, so the harness reproduces its public
    // effect through the public CultureManager API with the standard Italian
    // regional conventions). Probe `cx3-itreg`: printed `&D` then follows
    // `dd/MM/yyyy`, `&T` follows `HH:mm`.
    const CM = GC.Spread.Common.CultureManager;
    const it = new GC.Spread.Common.CultureInfo();
    Object.assign(it.DateTimeFormat, {
      shortDatePattern: 'dd/MM/yyyy',
      shortTimePattern: 'HH:mm',
      amDesignator: '',
      pmDesignator: '',
    });
    Object.assign(it.NumberFormat, {
      currencySymbol: '€',
      numberDecimalSeparator: ',',
      numberGroupSeparator: '.',
      currencyDecimalSeparator: ',',
      currencyGroupSeparator: '.',
      percentDecimalSeparator: ',',
      percentGroupSeparator: '.',
      numberGroupSizes: [3],
      currencyGroupSizes: [3],
      // The trial's addCultureInfo requires these three to be pairwise
      // different ("…should be different in culture info").
      listSeparator: ';',
      arrayListSeparator: '|',
      arrayGroupSeparator: '~',
    });
    CM.addCultureInfo('it-it', it);
    CM.culture('it-it');
  }
  const D = GC?.Spread?.Sheets?.Designer;
  if (!D?.Designer) {
    throw new Error(
      'official designer global not found; keys=' +
        Object.keys(GC?.Spread?.Sheets ?? {}).join(',') +
        ' window=' +
        !!(window as any).GC,
    );
  }
  const designer = new D.Designer(host);
  return { GC, designer, side: 'official' };
}
