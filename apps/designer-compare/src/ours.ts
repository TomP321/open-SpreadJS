/* eslint-disable @typescript-eslint/no-explicit-any */

export async function bootOurs(host: HTMLElement): Promise<any> {
  // TASK 86: ?theme=dark loads our dark designer stylesheet and activates the dark block
  // (harness switch only). The dark chrome itself comes from the Ant Design dark algorithm, see below.
  const dark = new URLSearchParams(location.search).get('theme') === 'dark';
  await import('@sheetsmith/spread-sheets/styles/gc.spread.sheets.css');
  await import('@sheetsmith/spread-sheets/styles/gc.spread.sheets.excel2013white.css');
  if (dark)
    await import('@sheetsmith/spread-sheets-designer/styles/gc.spread.sheets.designer.dark.min.css');
  else
    await import('@sheetsmith/spread-sheets-designer/styles/gc.spread.sheets.designer.light.min.css');
  const core: any = await import('@sheetsmith/spread-sheets');
  const GC = core.GC;
  (globalThis as any).GC = GC;
  // TASK 108: the compare page loads the same add-ins the official side loads that OUR
  // packages implement (print/pdf machinery lives in the core, the IO add-in installs
  // workbook.open/import/export/save) so the backstage File menu has full parity.
  await import('../../../packages/spread-sheets-io/dist/gc.spread.sheets.io.esm.js');
  const designerModule: any =
    await import('@sheetsmith/spread-sheets-designer');
  // TASK 87: `?lang=it` loads the Italian resource package before the Designer is
  // created (the official order: load the resource package, then construct), so
  // every label cached or measured at startup already uses the Italian strings.
  const lang = new URLSearchParams(location.search).get('lang');
  if (lang === 'it')
    await import('@sheetsmith/spread-sheets-designer-resources-it');
  else await import('@sheetsmith/spread-sheets-designer-resources-en');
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
  if (dark) {
    // Since the Ant Design migration the dark chrome comes from the consumer's ConfigProvider theme
    // (the dark stylesheet carries no palette any more), so the harness applies the dark algorithm
    // the way a consumer app would.
    const antd: any = await import('antd');
    designer.setConfigProviderTheme({ algorithm: antd.theme.darkAlgorithm });
    host.dataset.theme = 'dark';
  }
  return { GC, designer, side: 'ours' };
}
