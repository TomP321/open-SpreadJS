import { columnLabel, formatSheetName, type LexOptions } from './lexer.ts';
import type { RefNode } from './ast.ts';

export function renderRef(node: RefNode, options: LexOptions): string {
  const r1c1 = options.r1c1 ?? node.r1c1;
  let text: string;
  if (r1c1) {
    const rowPart = (value: number, rel: boolean) => (rel ? (value === 0 ? '' : `[${value}]`) : String(value + 1));
    const colPart = (value: number, rel: boolean) => (rel ? (value === 0 ? '' : `[${value}]`) : String(value + 1));
    if (node.wholeRow) text = `R${rowPart(node.r1, node.r1Rel)}:R${rowPart(node.r2, node.r2Rel)}`;
    else if (node.wholeCol) text = `C${colPart(node.c1, node.c1Rel)}:C${colPart(node.c2, node.c2Rel)}`;
    else if (node.rowOnly) text = `R${rowPart(node.r1, node.r1Rel)}`;
    else if (node.colOnly) text = `C${colPart(node.c1, node.c1Rel)}`;
    else {
      text = `R${rowPart(node.r1, node.r1Rel)}C${colPart(node.c1, node.c1Rel)}`;
      const sameCell = node.r1 === node.r2 && node.c1 === node.c2;
      if (!sameCell) text += `:R${rowPart(node.r2, node.r2Rel)}C${colPart(node.c2, node.c2Rel)}`;
    }
  } else {
    const cell = (row: number, col: number, rowAbs: boolean, colAbs: boolean) =>
      `${colAbs ? '$' : ''}${columnLabel(col)}${rowAbs ? '$' : ''}${row + 1}`;
    if (node.wholeRow) text = `${node.r1Abs ? '$' : ''}${node.r1 + 1}:${node.r2Abs ? '$' : ''}${node.r2 + 1}`;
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
    const externalSheet = node.external.sheet ? `${formatSheetName(node.external.sheet)}!` : '';
    return `${workbook}${externalSheet}${text}`;
  }
  return node.bare ? `!${text}` : node.sheet ? `${formatSheetName(node.sheet)}!${text}` : text;
}
