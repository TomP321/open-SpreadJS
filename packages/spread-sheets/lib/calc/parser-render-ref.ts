import { columnLabel, formatSheetName, type LexOptions } from './lexer.ts';
import type { RefNode } from './ast.ts';

function formatRcPart(value: number, relative: boolean): string {
  if (!relative) return String(value + 1);
  return value === 0 ? '' : `[${value}]`;
}

export function renderRef(node: RefNode, options: LexOptions): string {
  const r1c1 = options.r1c1 ?? node.r1c1;
  let text: string;
  if (r1c1) {
    switch (true) {
      case Boolean(node.wholeRow):
        text = `R${formatRcPart(node.r1, node.r1Rel)}:R${formatRcPart(node.r2, node.r2Rel)}`;
        break;
      case Boolean(node.wholeCol):
        text = `C${formatRcPart(node.c1, node.c1Rel)}:C${formatRcPart(node.c2, node.c2Rel)}`;
        break;
      case Boolean(node.rowOnly):
        text = `R${formatRcPart(node.r1, node.r1Rel)}`;
        break;
      case Boolean(node.colOnly):
        text = `C${formatRcPart(node.c1, node.c1Rel)}`;
        break;
      default: {
        text = `R${formatRcPart(node.r1, node.r1Rel)}C${formatRcPart(node.c1, node.c1Rel)}`;
        const sameCell = node.r1 === node.r2 && node.c1 === node.c2;
        if (!sameCell)
          text += `:R${formatRcPart(node.r2, node.r2Rel)}C${formatRcPart(node.c2, node.c2Rel)}`;
      }
    }
  } else {
    const cell = (row: number, col: number, rowAbs: boolean, colAbs: boolean) =>
      `${colAbs ? '$' : ''}${columnLabel(col)}${rowAbs ? '$' : ''}${row + 1}`;
    if (node.wholeRow)
      text = `${node.r1Abs ? '$' : ''}${node.r1 + 1}:${node.r2Abs ? '$' : ''}${node.r2 + 1}`;
    else if (node.wholeCol)
      text = `${node.c1Abs ? '$' : ''}${columnLabel(node.c1)}:${node.c2Abs ? '$' : ''}${columnLabel(node.c2)}`;
    else {
      text = cell(node.r1, node.c1, node.r1Abs, node.c1Abs);
      if (node.range || node.r1 !== node.r2 || node.c1 !== node.c2)
        text += ':' + cell(node.r2, node.c2, node.r2Abs, node.c2Abs);
    }
  }
  if (node.external) {
    const workbook = node.external.path
      ? `[${node.external.path}[${node.external.name}]]`
      : `[${node.external.name}]`;
    const externalSheet = node.external.sheet
      ? `${formatSheetName(node.external.sheet)}!`
      : '';
    return `${workbook}${externalSheet}${text}`;
  }
  if (node.bare) return `!${text}`;
  return node.sheet ? `${formatSheetName(node.sheet)}!${text}` : text;
}
