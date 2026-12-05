import type { DesignerApi as Designer } from '../../designer-api.ts';
import { hyperlinkWriter, newStyle, recordView } from '../../core-internals.ts';
import { activeSheet, topCell } from '../base.ts';

function fallbackAddress(
  data: Record<string, unknown>,
  email: string,
  reference: string,
): string {
  if (email) {
    const subject = String(data.subject ?? '').trim()
      ? `?subject=${String(data.subject).trim()}`
      : '';
    return `mailto:${email}${subject}`;
  }
  if (reference) return `#${reference}`;
  return '';
}

export function applyHyperlink(
  d: Designer,
  data: Record<string, unknown>,
): void {
  const sheet = activeSheet(d);
  const { row, col } = topCell(sheet);
  if (data.remove) {
    hyperlinkWriter(sheet).setHyperlink(row, col, null);
    return;
  }
  const targetIndex = ['blank', 'self', 'parent', 'top'].indexOf(
    String(data.target ?? 'blank'),
  );
  // The dialog's three tabs produce the three address forms of the trial.
  const email = String(data.email ?? '').trim();
  const reference = String(data.reference ?? '').trim();
  const address = String(
    data.address ?? data.url ?? fallbackAddress(data, email, reference),
  );
  if (!address) return;
  /* TASK 146 battery (links-comments/insertHyperLink/ok, official probe): with an empty
   * "Text to display:" the trial writes the ADDRESS into the cell (value 120 -> url). */
  const text =
    String(data.text ?? '').trim() !== '' ? String(data.text) : address;
  sheet.setValue(row, col, text);
  /* TASK 146 (official probe): the trial's dialog stores the themed link colors and drawUnderline
   * false — the visible blue/underline comes from the `Hyperlink` named style it applies to the cell. */
  sheet.setHyperlink(row, col, {
    url: address,
    tooltip: String(data.tooltip ?? ''),
    target: Math.max(0, targetIndex),
    drawUnderline: false,
    linkColor: String(data.linkColor ?? '') || 'hyperlink',
    visitedLinkColor:
      String(data.visitedLinkColor ?? '') || 'followedHyperlink',
  });
  // Official applies the built-in `Hyperlink` cell style: named style on the workbook + parentName on the cell.
  const wb = d.getWorkbook();
  if (!wb.getNamedStyle('Hyperlink')) {
    const hyperlinkStyle = newStyle(d.gc);
    Object.assign(hyperlinkStyle, {
      foreColor: 'hyperlink',
      font: '14.6667px Calibri',
      themeFont: 'Body',
      textDecoration: 1,
    });
    recordView(hyperlinkStyle).builtInId = 8;
    hyperlinkStyle.name = 'Hyperlink';
    wb.addNamedStyle(hyperlinkStyle);
  }
  // TASK 146 (links-comments/insertHyperLink): the trial stamps the DEFAULT-cell quartet
  // (hAlign 3 / vAlign 0 / imeMode auto / themeFont Body) plus parentName — no inherited font merges in.
  const linkStyle = newStyle(d.gc);
  Object.assign(linkStyle, {
    hAlign: 3,
    vAlign: 0,
    imeMode: 1,
    themeFont: 'Body',
    parentName: 'Hyperlink',
  });
  sheet.setStyle(row, col, linkStyle);
}
