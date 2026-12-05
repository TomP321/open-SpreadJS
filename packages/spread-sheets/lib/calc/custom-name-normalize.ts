import { getActiveCalcLanguagePackage } from './language-packages.ts';
import { parseFormula, astToText } from './parser.ts';

/**
 * Canonical English form of a name expression typed in any accepted grammar
 * (TASK 89): stored name text stays invariant so `toJSON`/XLSX never carry localized
 * formulas. Unparseable text is returned unchanged (still rejected by assertNameFormula).
 * TASK 159 (trial probe `.probe/t159/w8-trial-nameform.json`): the trial always stores this
 * canonical form — `sum(...)` becomes `SUM(...)`, spaces collapse, a leading `=` is dropped — so
 * re-serialization runs even without an active language package. A sheet qualifier is also
 * resolved to the real sheet's spelling (typed `foo!a1` with a sheet `Foo` is stored `Foo!A1`;
 * trial probe `.probe/f159/nm.mjs`), a qualifier that matches no sheet keeps its typed spelling.
 */
export function normalizeNameFormula(
  formula: string,
  r1c1 = false,
  sheetNames?: () => string[],
): string {
  const language = getActiveCalcLanguagePackage() ?? undefined;
  try {
    const ast = parseFormula(formula, { r1c1, language });
    if (sheetNames) resolveSheetSpelling(ast, sheetNames());
    return astToText(ast, { r1c1 });
  } catch {
    return formula;
  }
}

/** Rewrites every sheet qualifier of the tree (in place) to the spelling of the matching real sheet. */
function resolveSheetSpelling(
  node: unknown,
  names: string[],
  seen: WeakSet<object> = new WeakSet(),
): void {
  if (!node || typeof node !== 'object' || seen.has(node)) return;
  seen.add(node); // the parsed tree can hold cyclic engine caches
  // Traverse dynamic AST fields, including engine caches not declared on AstNode.
  const record = node as Record<string, unknown>;
  const kind = record.kind;
  if (
    (kind === 'ref' || kind === 'name') &&
    typeof record.sheet === 'string' &&
    !record.external
  ) {
    const requestedSheetName = record.sheet.toLowerCase();
    const matchingSheetName = names.find(
      (name) => name.toLowerCase() === requestedSheetName,
    );
    if (matchingSheetName !== undefined) record.sheet = matchingSheetName;
  }
  for (const key of Object.keys(record)) {
    if (key === '_cache') continue;
    const child = record[key];
    if (Array.isArray(child))
      for (const item of child) resolveSheetSpelling(item, names, seen);
    else if (child && typeof child === 'object')
      resolveSheetSpelling(child, names, seen);
  }
}
