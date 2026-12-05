import { fileURLToPath } from 'node:url';
import { libraryConfig, reactPeerExternal } from '../../vite.library.mts';

const shim = (name: string) =>
  fileURLToPath(new URL(`./lib/umd-shims/${name}`, import.meta.url));

export default libraryConfig({
  entry: 'lib/main.tsx',
  name: 'index',
  esmFile: 'index.js',
  external: [reactPeerExternal, '@mescius/spread-sheets'],
  browserEntry: 'lib/browser.tsx',
  browserFile: 'gc.spread.sheets.react.min.js',
  browserName: '__sheetsmithReactUMD',
  browserAliases: {
    '@mescius/spread-sheets': shim('spread-sheets.cjs'),
    'react/jsx-dev-runtime': shim('react-jsx-runtime.cjs'),
    'react/jsx-runtime': shim('react-jsx-runtime.cjs'),
    'react-dom': shim('react-dom.cjs'),
    react: shim('react.cjs'),
  },
  browserFooter:
    "if (window.GC && window.GC.Spread && window.GC.Spread.Sheets) { window.GC.Spread.Sheets.React = __sheetsmithReactUMD; } else { console.warn('Sheetsmith React UMD: window.GC is missing; load the SpreadJS core before this script.'); }",
});
