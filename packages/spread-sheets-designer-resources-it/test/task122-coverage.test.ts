/* TASK 122: resource-completeness gate for the Italian UI.
 *
 * 1. Every static `${res.…}` placeholder and every literal helper key found in the
 *    Designer source must resolve inside the Italian resource tree (no raw-key or
 *    English-fallback rendering left for the keys the UI actually asks for).
 * 2. The labels that the UI looks up dynamically (`dialogs.<uiKey(label)>` for
 *    data-bearing lists: Format Cells type/symbol/locale lists, barcode fields, sort
 *    combos, subtotal functions, series units, tab states, table/pivot style elements,
 *    generated column captions) are enumerated here and must exist in Italian too.
 */
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { italianResources } from '../lib/main.ts';
import { englishResources } from '@mescius/spread-sheets-designer';

type Tree = Record<string, unknown>;

/** Identical algorithm to the Designer's `uiKey` (resolve.ts). */
function uiKey(text: string): string {
  let out = text
    .replace(/[^A-Za-z0-9]+(.)/g, (_m, c: string) => c.toUpperCase())
    .replace(/[^A-Za-z0-9]/g, '');
  out = out.charAt(0).toLowerCase() + out.slice(1);
  return /^[0-9]/.test(out) ? `n${out}` : out;
}

function leafAt(tree: Tree, path: string): unknown {
  let current: unknown = tree;
  for (const part of path.split('.')) {
    if (!current || typeof current !== 'object') return undefined;
    current = (current as Tree)[part];
  }
  return current;
}

const itTree = italianResources as Tree;
const enTree = englishResources as Tree;

/* ------------------------------------------------------------------ scan ---- */

function designerSources(): string[] {
  const root = fileURLToPath(
    new URL('../../spread-sheets-designer/lib', import.meta.url),
  );
  const out: string[] = [];
  const walk = (dir: string): void => {
    for (const entry of readdirSync(dir)) {
      if (entry === 'node_modules' || entry === 'dist') continue;
      const p = `${dir}/${entry}`;
      if (statSync(p).isDirectory()) walk(p);
      else if (/\.(ts|tsx)$/.test(entry)) {
        const src = readFileSync(p, 'utf8')
          .replace(/\/\*[\s\S]*?\*\//g, '') // strip block comments (doc comments quote `${res.…}` too)
          .replace(/^\s*\/\/.*$/gm, '');
        out.push(src);
      }
    }
  };
  walk(root);
  return out;
}

/**
 * Helper-call shapes that build a resource path from a literal key. The Designer
 * defines small local helpers per file (`T`, `sr`, `cm`, `st`, `fmt`, `rc`, `res`,
 * `t`, …); each definition maps its helper name to a subtree, and every literal
 * call `name('key'…` (optionally with a leading `designer,` argument) must then
 * resolve as `<subtree>.<key>` in the Italian tree.
 */
const DEF_RE =
  /const (\w+) = \([^)]*\)[^\n]{0,60}?=>[^\n]{0,60}?\\\$\{res\.([A-Za-z0-9_.]+)\.\$\{/g;
/** `T` imported from dialogs/t.js always maps to `dialogs`. */
const GLOBAL_HELPERS: Record<string, string> = {
  T: 'dialogs',
  resource: 'full-path',
};

describe('TASK 122: every resource key the Designer UI asks for exists in Italian', () => {
  const sources = designerSources();

  it('every static ${res.…} placeholder resolves in the Italian tree', () => {
    const missing = new Set<string>();
    for (const src of sources) {
      for (const match of src.matchAll(/(?<!\\)\$\{res\.([A-Za-z0-9_.]+)\}/g)) {
        const path = match[1];
        if (path.endsWith('.') || path.includes('..')) continue; // truncated dynamic template
        if (typeof leafAt(itTree, path) !== 'string') missing.add(path);
      }
    }
    expect([...missing]).toEqual([]);
  });

  it('every literal helper key resolves in the Italian tree', () => {
    const missing = new Set<string>();
    for (const src of sources) {
      const helpers: Record<string, string> = { ...GLOBAL_HELPERS };
      for (const def of src.matchAll(DEF_RE)) {
        const subtree = def[2].replace(/\.$/, '');
        helpers[def[1]] = subtree;
      }
      for (const [name, subtree] of Object.entries(helpers)) {
        if (subtree === 'full-path') continue;
        const call = new RegExp(
          `\\b${name}\\((?:designer, )?'([A-Za-z0-9]+)'`,
          'g',
        );
        for (const match of src.matchAll(call)) {
          const path = `${subtree}.${match[1]}`;
          if (typeof leafAt(itTree, path) !== 'string') missing.add(path);
        }
      }
    }
    expect([...missing]).toEqual([]);
  });
});

/* -------------------------------------------------- dynamic label registry ---- */

const BARCODE_FIELDS = [
  'Location Reference',
  'Value',
  'Color',
  'Quiet Zone Left',
  'Quiet Zone Top',
  'Background Color',
  'Quiet Zone Right',
  'Quiet Zone Bottom',
  'Error Correction Level',
  'Model',
  'Version',
  'Mask',
  'Connection',
  'Connection No',
  'CharCode',
  'Charset',
  'Show Label',
  'Label Position',
  'Add On',
  'Add On Label Position',
  'Text Align',
];
const DATE_TYPES = [
  '3/14/2001',
  'Wednesday, March 14, 2001',
  '3/14',
  '3/14/01',
  '03/14/01',
  '14-Mar',
  '14-Mar-01',
  'Mar-01',
  'March-01',
  'March 14, 2001',
  '3/14/01 1:30 PM',
  '3/14/01 13:30',
  'M',
  'M-01',
  '3/14/2001',
  '14-Mar-2001',
];
const TIME_TYPES = [
  '1:30:00 PM',
  '13:30',
  '1:30 PM',
  '13:30:00',
  '30:00.0',
  '887149:30:00',
];
const FRACTION_TYPES = [
  'Up to one digit (1/4)',
  'Up to two digits (21/25)',
  'Up to three digits (312/943)',
  'As halves (1/2)',
  'As quarters (2/4)',
  'As eighths (4/8)',
  'As sixteenths (8/16)',
  'As tenths (3/10)',
  'As hundredths (30/100)',
];
const SPECIAL_TYPES = [
  'Zip Code',
  'Zip Code + 4',
  'Phone Number',
  'Social Security Number',
];
const SYMBOL_AND_LOCALE = [
  'None',
  'English (United States)',
  'Japanese (Japan)',
  'Chinese (China)',
  'Korean (Korea)',
];
const SORT_ITEMS = [
  'Values',
  'Cell Color',
  'Font Color',
  'A to Z',
  'Z to A',
  'On Top',
  'On Bottom',
  'No Font Color',
  'No Cell Color',
];
const SUBTOTAL_FUNCTIONS = ['Sum', 'Count', 'Average', 'Max', 'Min', 'Product'];
const SERIES_UNITS = ['Day', 'Weekday', 'Month', 'Year'];
const TAB_STATES = ['normal', 'hover', 'selected'];
const PIVOT_ELEMENTS = [
  'Whole Table',
  'Report Filter Labels',
  'Report Filter Values',
  'First Column stripe',
  'Second Column Stripe',
  'First Row Stripe',
  'Second Row Stripe',
  'First Column',
  'Header Row',
  'First Header Cell',
  'Subtotal Column 1',
  'Subtotal Column 2',
  'Subtotal Column 3',
  'Blank Row',
  'Subtotal Row 1',
  'Subtotal Row 2',
  'Subtotal Row 3',
  'Column SubHeading 1',
  'Column SubHeading 2',
  'Column SubHeading 3',
  'Row SubHeading 1',
  'Row SubHeading 2',
  'Row SubHeading 3',
  'Grand Total Column',
  'Grand Total Row',
];

/** IT values allowed to equal the English one: culture-neutral format pattern samples
 *  (digits, separators and the AM/PM designator are part of the format code, the
 *  Italian Excel shows them verbatim) and the loanword CharCode. */
const allowedSameAsEnglishLabels = new Set<string>([
  '3/14/2001',
  '3/14',
  '3/14/01',
  '03/14/01',
  'M',
  'M-01',
  '3/14/01 1:30 PM',
  '3/14/01 13:30',
  '1:30:00 PM',
  '13:30',
  '1:30 PM',
  '13:30:00',
  '30:00.0',
  '887149:30:00',
  'CharCode',
  // The Italian Excel keeps the function-name tokens Max and Min verbatim.
  'Max',
  'Min',
]);

describe('TASK 122: dynamic `dialogs.<uiKey(label)>` label lookups are covered in Italian', () => {
  const labels = [
    ...BARCODE_FIELDS,
    ...DATE_TYPES,
    ...TIME_TYPES,
    ...FRACTION_TYPES,
    ...SPECIAL_TYPES,
    ...SYMBOL_AND_LOCALE,
    ...SORT_ITEMS,
    ...SUBTOTAL_FUNCTIONS,
    ...PIVOT_ELEMENTS,
  ];
  it.each(labels)('dialogs.%s is translated', (label) => {
    const path = `dialogs.${uiKey(label)}`;
    const italian = leafAt(itTree, path);
    const english = leafAt(enTree, path);
    expect(typeof italian, path).toBe('string');
    expect(typeof english, path).toBe('string'); // EN mirrors the literal the code falls back to
    if (!allowedSameAsEnglishLabels.has(label))
      expect(italian !== label, path).toBe(true);
  });

  it('series units resolve as dialogs.day/weekday/month/year', () => {
    for (const unit of SERIES_UNITS) {
      expect(typeof leafAt(itTree, `dialogs.${unit.toLowerCase()}`), unit).toBe(
        'string',
      );
    }
  });

  it('tab style states resolve as dialogs.stateNormal/stateHover/stateSelected', () => {
    for (const state of TAB_STATES) {
      const path = `dialogs.state${state[0]!.toUpperCase()}${state.slice(1)}`;
      expect(typeof leafAt(itTree, path), path).toBe('string');
      expect(leafAt(itTree, path)).not.toBe(state);
    }
  });

  it('generated column captions resolve in both spellings', () => {
    for (const letter of 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('')) {
      expect(
        leafAt(itTree, `columnLabelsSpaced.column${letter}`),
        `column ${letter}`,
      ).toBe(`Colonna ${letter}`);
      expect(
        leafAt(itTree, `columnLabelsCompact.column${letter}`),
        `column${letter}`,
      ).toBe(`Colonna ${letter}`);
      expect(
        leafAt(enTree, `columnLabelsSpaced.column${letter}`),
        `EN column ${letter}`,
      ).toBe(`Column ${letter}`);
      expect(
        leafAt(enTree, `columnLabelsCompact.column${letter}`),
        `EN column${letter}`,
      ).toBe(`Column${letter}`);
    }
  });

  it('row/column dimension dialogs and header context-menu items are translated', () => {
    expect(leafAt(itTree, 'dialogs.rowHeight')).toBe('Altezza riga');
    expect(leafAt(itTree, 'dialogs.columnWidth')).toBe('Larghezza colonna');
    expect(leafAt(itTree, 'dialogs.rowHeightColon')).toBe('Altezza riga:');
    expect(leafAt(itTree, 'dialogs.columnWidthColon')).toBe(
      'Larghezza colonna:',
    );
    expect(leafAt(itTree, 'dialogs.standardHeight')).toBe('Altezza standard');
    expect(leafAt(itTree, 'dialogs.standardWidth')).toBe('Larghezza standard');
    expect(leafAt(itTree, 'contextMenu.rowHeight')).toBe('Altezza riga...');
    expect(leafAt(itTree, 'contextMenu.columnWidth')).toBe(
      'Larghezza colonna...',
    );
  });

  it('the pivot-style gallery section title resolves from dialogs.custom', () => {
    expect(leafAt(itTree, 'dialogs.custom')).toBe('Personalizzato');
  });

  it('quick conditional-format rule dialog keys (CfQuickRuleDialog dynamic keys) exist in Italian', () => {
    const quickKeys = [
      'greaterThanDialog',
      'greaterThanPrompt',
      'lessThanDialog',
      'lessThanPrompt',
      'betweenDialog',
      'betweenPrompt',
      'equalToDialog',
      'equalToPrompt',
      'textThatContains',
      'textContainsPrompt',
      'aDateOccurring',
      'dateOccurringPrompt',
      'duplicateValuesDialog',
      'duplicateContainsPrompt',
      'top10ItemsDialog',
      'top10PercentDialog',
      'bottom10ItemsDialog',
      'bottom10PercentDialog',
      'rankTopPrompt',
      'rankBottomPrompt',
      'aboveAverageDialog',
      'aboveAveragePrompt',
      'belowAverageDialog',
      'belowAveragePrompt',
      'secondValue',
      'lightRedFillDarkRedText',
      'yellowFillDarkYellowText',
      'greenFillDarkGreenText',
      'lightRedFill',
      'redText',
      'redBorder',
      'customFormat',
      'yesterday',
      'today',
      'tomorrow',
      'last7Days',
      'lastWeek',
      'thisWeek',
      'nextWeek',
      'lastMonth',
      'thisMonth',
      'nextMonth',
    ];
    for (const key of quickKeys) {
      const path = `dialogs.${key}`;
      expect(typeof leafAt(itTree, path), path).toBe('string');
      expect(typeof leafAt(enTree, path), path).toBe('string'); // EN mirrors the fallback the dialog shows
      expect(leafAt(itTree, path) !== leafAt(enTree, path), path).toBe(true);
    }
  });

  it('SettingsDialog-introduced captions exist in both trees', () => {
    for (const key of [
      'newList',
      'listEntries',
      'name',
      'pattern',
      'namedPatternsList',
      'spreadSettings',
      'sheetSettings',
    ]) {
      expect(typeof leafAt(enTree, `settings.${key}`), key).toBe('string');
      expect(typeof leafAt(itTree, `settings.${key}`), key).toBe('string');
    }
  });

  it('every function description in the tree is translated (TASK 122 item 4)', () => {
    const enDescs = (enTree.functionDescriptions ?? {}) as Record<
      string,
      unknown
    >;
    const itDescs = (itTree.functionDescriptions ?? {}) as Record<
      string,
      unknown
    >;
    expect(Object.keys(enDescs).length).toBeGreaterThan(200);
    const same = Object.keys(enDescs).filter(
      (name) => itDescs[name] === enDescs[name],
    );
    expect(same).toEqual([]);
    expect(itDescs.SUM).toBe('Somma i valori specificati.');
  });

  it('no Italian resource string smuggles soft hyphens (TASK 122: clipping is a CSS job)', () => {
    const offenders: string[] = [];
    const walkTree = (tree: Tree, prefix: string): void => {
      for (const [key, value] of Object.entries(tree)) {
        const path = prefix ? `${prefix}.${key}` : key;
        if (value && typeof value === 'object' && !Array.isArray(value))
          walkTree(value as Tree, path);
        else if (typeof value === 'string' && value.includes('\u00ad'))
          offenders.push(path);
      }
    };
    walkTree(itTree, '');
    expect(offenders).toEqual([]);
  });
});
