import { originalDeclarationDoc } from './contract-docs.ts';

/** Raccoglie la documentazione dei template dei report, dei template di cella con nome e degli scenari. */
export function reportScenarioContractDocs(): Map<string, string> {
  const sources = {
    'GC.Spread.Report.ReportSheet': 'report/report.ts',
    'GC.Spread.Report.TemplateSheet': 'report/template.ts',
    'GC.Spread.Sheets.NamedCellTemplates.NamedCellTemplatesManager':
      'named-cell-template-manager.ts',
    'GC.Spread.Sheets.Scenarios.ScenarioManager': 'features/scenarios.ts',
    'GC.Spread.Sheets.Scenarios.ScenarioPanel': 'features/scenario-panel.ts',
  };
  const docs = new Map<string, string>();
  for (const [path, file] of Object.entries(sources)) {
    docs.set(path, originalDeclarationDoc(path.split('.').pop()!, file));
  }
  return docs;
}
