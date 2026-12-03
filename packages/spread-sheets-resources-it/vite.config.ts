import { libraryConfig } from '../../vite.library.mts';

export default libraryConfig({
  entry: 'lib/main.ts',
  name: 'index',
  esmFile: 'index.js',
  external: ['@mescius/spread-sheets'],
  browserEntry: 'lib/browser.ts',
  browserFile: 'gc.spread.sheets.resources.it.min.js',
  browserName: 'OpenSheetsResources',
  browserExternal: ['@mescius/spread-sheets'],
});
