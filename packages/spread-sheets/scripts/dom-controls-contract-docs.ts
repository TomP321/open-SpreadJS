import { originalDeclarationDoc } from './contract-docs.ts';

const controlSources = {
  'ContextMenu.ContextMenu': 'features/context-menu.ts',
  'ContextMenu.MenuView': 'features/context-menu.ts',
  'FormulaPanel.FormulaEditor': 'features/formula-panel.ts',
  'FormulaPanel.findControl': 'features/formula-panel.ts',
  'FormulaTextBox.FormulaTextBox': 'features/formula-text-box.ts',
  'FormulaTextBox.findControl': 'features/control-registry.ts',
  'NameBox.NameBox': 'features/name-box.ts',
  'NameBox.findControl': 'features/control-registry.ts',
  'StatusBar.StatusBar': 'features/status-bar.ts',
  'StatusBar.StatusItem': 'features/status-item.ts',
  'StatusBar.findControl': 'features/control-registry.ts',
  'Touch.TouchToolStrip': 'touch/strip.ts',
  'Touch.TouchToolStripItem': 'touch/item.ts',
  'Touch.TouchToolStripSeparator': 'touch/separator.ts',
};

/** Raccoglie la documentazione originale dei controlli DOM e della ricerca per host per il contratto pubblico. */
export function domControlsContractDocs(): Map<string, string> {
  const sheets = 'GC.Spread.Sheets';
  const docs = new Map<string, string>();
  for (const [path, file] of Object.entries(controlSources)) {
    const name = path.slice(path.lastIndexOf('.') + 1);
    docs.set(`${sheets}.${path}`, originalDeclarationDoc(name, file));
  }
  docs.set(
    `${sheets}.findControl`,
    originalDeclarationDoc('findSheetControl', 'features/control-registry.ts'),
  );
  return docs;
}
