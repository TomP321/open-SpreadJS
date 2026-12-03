import { libraryConfig } from '../../vite.library.mts';

export default libraryConfig({
  entry: 'lib/main.ts',
  name: 'index',
  esmFile: 'index.js',
  external: ['@mescius/spread-sheets-designer'],
  browserEntry: 'lib/browser.ts',
  browserFile: 'gc.spread.sheets.designer.resource.en.min.js',
  browserName: 'OpenSheetsResources',
});
