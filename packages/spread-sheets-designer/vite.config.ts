import { libraryConfig, reactPeerExternal } from '../../vite.library.mts';

export default libraryConfig({
  entry: 'lib/main.ts',
  name: 'gc.spread.sheets.designer',
  esmFile: 'gc.spread.sheets.designer.esm.js',
  external: [reactPeerExternal, /^@mescius\/spread-sheets(?:\/|$)/],
  browserEntry: 'lib/browser.ts',
  browserFile: 'gc.spread.sheets.designer.all.min.js',
  browserName: 'GCDesigner',
  browserBundledReact: true,
});
