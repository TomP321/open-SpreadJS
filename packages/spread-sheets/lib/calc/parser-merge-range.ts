import type { AstNode } from './ast.ts';

/** Merges two static references into a single reference when possible. */
export function mergeRange(left: AstNode, right: AstNode): AstNode {
  if (
    left.kind === 'ref' &&
    right.kind === 'ref' &&
    !left.wholeRow &&
    !right.wholeRow
  ) {
    // `Sheet1!A1:B2` names the sheet once for the whole range, so the sheet of
    // either endpoint belongs to both sides. Only two *different* sheet names
    // (`Sheet1!A1:Sheet2!B2`) keep the range split into two references.
    const sheet = left.sheet ?? right.sheet;
    const sameSheet = (left.sheet ?? '') === (right.sheet ?? '');
    const oneSided = (left.sheet === undefined) !== (right.sheet === undefined);
    if (sameSheet || oneSided) {
      if (sheet !== undefined) {
        if (left.sheet === undefined) left.sheet = sheet;
        if (right.sheet === undefined) right.sheet = sheet;
      }
      left.r2 = right.r2;
      left.c2 = right.c2;
      left.r2Rel = right.r2Rel;
      left.c2Rel = right.c2Rel;
      left.r2Abs = right.r2Abs;
      left.c2Abs = right.c2Abs;
      left.wholeRow = left.wholeRow || right.wholeRow;
      left.wholeCol = left.wholeCol || right.wholeCol;
      left.range = true;
      return left;
    }
  }
  return { kind: 'range', start: left, end: right };
}
