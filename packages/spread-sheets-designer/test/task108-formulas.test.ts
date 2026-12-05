/*
 * TASK 108 (Formulas tab, black-box probes on both sides):
 * - Insert Function search also matches description words: "average" answers the
 *   COVAR family (their descriptions say "...average of the products...").
 * - Function Arguments rows keep the optional-value brackets for fixed-arity
 *   functions (RANK.AVG -> `number`, `ref`, `[order]`) but drop them for
 *   functions with a repeating argument (AVERAGE -> `number1`, `number2`;
 *   AVERAGEIFS -> the five criteria names, no brackets, no ellipsis row).
 * - The Name Manager Value column reads bare references as cells: a single cell
 *   answers its value (120), a multi-cell range answers `{...}` — never the
 *   `#VALUE!` that implicit-intersection evaluation produces.
 */
import { describe, expect, it } from 'vitest';
import { GC } from '@mescius/spread-sheets';
import {
  definedNameValue,
  saveDefinedName,
  type DefinedNameEntry,
} from '../lib/defined-names.ts';
import {
  functionArgumentRows,
  searchFunctions,
} from '../lib/function-library.ts';

const entry = (refersTo: string, scope = 'Workbook'): DefinedNameEntry => ({
  id: refersTo,
  text: 'n',
  value: 'n',
  name: 'n',
  scope,
  refersTo,
  comment: '',
  readOnly: false,
});

describe('TASK 108 Insert Function search', () => {
  it('matches description words like the trial ("average" answers the COVAR family)', () => {
    const hits = searchFunctions('average');
    for (const name of [
      'AVERAGE',
      'AVERAGEA',
      'AVERAGEIF',
      'AVERAGEIFS',
      'DAVERAGE',
      'AVEDEV',
      'COVAR',
      'COVARIANCE.P',
      'COVARIANCE.S',
      'RANK.AVG',
    ]) {
      expect(hits, name).toContain(name);
    }
    // Trial order: name matches first (alphabetical), then description matches.
    const nameMatches = hits.filter((name) =>
      name.toLowerCase().includes('average'),
    );
    expect(nameMatches).toEqual([
      'AVERAGE',
      'AVERAGEA',
      'AVERAGEIF',
      'AVERAGEIFS',
      'DAVERAGE',
    ]);
    expect(hits.indexOf('AVERAGE')).toBeLessThan(hits.indexOf('COVAR'));
    expect(hits.indexOf('DAVERAGE')).toBeLessThan(hits.indexOf('AVEDEV'));
  });
});

describe('TASK 108 Function Arguments rows', () => {
  it('keeps the optional brackets for a fixed-arity function (RANK.AVG)', () => {
    expect(functionArgumentRows('RANK.AVG')).toEqual([
      'number',
      'ref',
      '[order]',
    ]);
  });
  it('drops brackets and the ellipsis row for repeating-argument functions (trial)', () => {
    expect(functionArgumentRows('AVERAGE')).toEqual(['number1', 'number2']);
    expect(functionArgumentRows('AVERAGEIFS')).toEqual([
      'average_range',
      'criteria_range1',
      'criteria1',
      'criteria_range2',
      'criteria2',
    ]);
  });
});

describe('TASK 108 Name Manager Value column', () => {
  it('answers the cell value for a single-cell reference and {...} for a range', () => {
    const workbook = new GC.Spread.Sheets.Workbook();
    const sheet = workbook.getActiveSheet();
    sheet.setValue(1, 1, 120);
    saveDefinedName(workbook, { name: 'One', refersTo: '=B2' });
    saveDefinedName(workbook, { name: 'Range', refersTo: '=B2:E5' });
    const entries = workbook.getCustomNames() as unknown as DefinedNameEntry[];
    void entries;
    expect(definedNameValue(GC, workbook, entry('=B2'))).toBe('120');
    expect(definedNameValue(GC, workbook, entry('=B2:E5'))).toBe('{...}');
    expect(definedNameValue(GC, workbook, entry(`=${sheet.name()}!$B$2`))).toBe(
      '120',
    );
    // Constants and formulas keep evaluating.
    expect(definedNameValue(GC, workbook, entry('=42'))).toBe('42');
    expect(definedNameValue(GC, workbook, entry('=B2*2'))).toBe('240');
    // An error reference keeps its error text (unchanged rule).
    expect(definedNameValue(GC, workbook, entry('=#REF!+1'))).toBe('#REF!');
  });
});
