import { originalDeclarationDoc } from './contract-docs.ts';

/** Collect declaration documentation for grid styling, scrolling and hyperlink codes. */
export function styleEnumContractDocs(): Map<string, string> {
  const names = [
    'HorizontalAlign', 'HorizontalPosition', 'Hyperlink.HyperlinkTargetType',
    'HyperlinkTargetType', 'LineStyle', 'ListType', 'NumbersFitMode', 'PatternType',
    'TextDecorationType', 'TextDirectionType', 'VertAlign', 'VerticalAlign',
    'VerticalPosition', 'VisualState',
  ];
  const docs = new Map<string, string>();
  for (const name of names) {
    const path = `GC.Spread.Sheets.${name}`;
    docs.set(path, originalDeclarationDoc(path, 'generated/enums.ts'));
  }
  return docs;
}
