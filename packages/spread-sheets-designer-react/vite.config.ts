import { fileURLToPath } from 'node:url';
import { libraryConfig, reactPeerExternal } from '../../vite.library.mts';

const shim = (name: string) =>
  fileURLToPath(new URL(`./lib/umd-shims/${name}`, import.meta.url));

export default libraryConfig({
  entry: 'lib/main.tsx',
  name: 'gc.spread.sheets.designer.react',
  esmFile: 'gc.spread.sheets.designer.react.esm.js',
  external: [
    reactPeerExternal,
    '@mescius/spread-sheets',
    '@mescius/spread-sheets-designer',
  ],
  browserEntry: 'lib/browser.tsx',
  browserFile: 'gc.spread.sheets.designer.react.min.js',
  browserName: '__sheetsmithDesignerReactUMD',
  browserAliases: {
    '@mescius/spread-sheets-designer': shim('spread-sheets-designer.cjs'),
    'react/jsx-dev-runtime': shim('react-jsx-runtime.cjs'),
    'react/jsx-runtime': shim('react-jsx-runtime.cjs'),
    react: shim('react.cjs'),
  },
  browserFooter:
    "if (window.GC && window.GC.Spread && window.GC.Spread.Sheets && window.GC.Spread.Sheets.Designer) { window.GC.Spread.Sheets.Designer.React = __sheetsmithDesignerReactUMD; } else { console.warn('Sheetsmith Designer React UMD: GC.Spread.Sheets.Designer is missing; load the Designer bundle before this script.'); }",
  browserDebugFile: 'gc.spread.sheets.designer.react.js',
});
