/* eslint-disable @typescript-eslint/no-explicit-any */

export async function bootOurs(host: HTMLElement): Promise<any> {
  // TASK 86: ?theme=dark loads our dark designer stylesheet and activates the dark block
  // (harness switch only). No JS theme is applied so the stylesheet drives the colors.
  const dark = new URLSearchParams(location.search).get('theme') === 'dark';
  await import('@sheetsmith/spread-sheets/styles/gc.spread.sheets.css');
  await import('@sheetsmith/spread-sheets/styles/gc.spread.sheets.excel2013white.css');
  await import(dark
    ? '@sheetsmith/spread-sheets-designer/styles/gc.spread.sheets.designer.dark.min.css'
    : '@sheetsmith/spread-sheets-designer/styles/gc.spread.sheets.designer.light.min.css');
  const core: any = await import('@sheetsmith/spread-sheets');
  const GC = core.default ?? core;
  (globalThis as any).GC = GC;
  // TASK 108: the compare page loads the same add-ins the official side loads that OUR
  // packages implement (print/pdf machinery lives in the core, the IO add-in installs
  // workbook.open/import/export/save) so the backstage File menu has full parity.
  await import('../../../packages/spread-sheets-io/dist/gc.spread.sheets.io.esm.js');
  const designerModule: any = await import('@sheetsmith/spread-sheets-designer');
  // TASK 87: `?lang=it` loads the Italian resource package before the Designer is
  // created (the official order: load the resource package, then construct), so
  // every label cached or measured at startup already uses the Italian strings.
  const lang = new URLSearchParams(location.search).get('lang');
  await import(lang === 'it' ? '@sheetsmith/spread-sheets-designer-resources-it' : '@sheetsmith/spread-sheets-designer-resources-en');
  // TASK 89: `?lang=it` also activates the Italian calc language package (and culture) on
  // the core before the Designer creates its workbook, so formulas accept/display
  // `=SOMMA(A1;A2)` — the same activation `@sheetsmith/spread-sheets-resources-it` performs.
  if (lang === 'it') {
    GC.Spread.Common.CultureManager.culture('it-it');
    GC.Spread.CalcEngine.LanguagePackages.languagePackages('it');
  }
  designerModule.installDesigner(GC);
  const D = GC.Spread.Sheets.Designer;
  const designer = new D.Designer(host);
  if (dark) host.dataset.theme = 'dark';
  return { GC, designer, side: 'ours' };
}
