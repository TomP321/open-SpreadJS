import { relsPath, type RecordValue } from './common.ts';
import {
  child,
  children,
  declaration,
  escapeXml,
  parseXml,
  section,
  tag,
} from './xml.ts';
import { StyleWriter, themeXml } from './styles.ts';
import {
  MAIN,
  related,
  relationshipXml,
  REL,
  xmlFile,
  type Relationship,
} from './zip.ts';
import { namesXml } from './xlsx-write-helpers.ts';
export function writePackageMetadata(
  json: RecordValue,
  sheets: RecordValue[],
  files: Record<string, Uint8Array | string>,
  oldFiles: Record<string, Uint8Array>,
  bookPath: string,
  base: string,
  bookRels: Relationship[],
  stylesPath: string,
  themePath: string,
  sharedPath: string,
  styles: StyleWriter,
  theme: string[],
  strings: string[],
  stringCount: number,
  sheetEntries: string[],
  parts: { path: string; type: string }[],
  hasDynamic: boolean,
  persons: Map<string, string>,
  mediaDefaults: Map<string, string>,
  ext: string,
  rid: (
    rels: Relationship[],
    type: string,
    target: string,
    external?: boolean,
  ) => string,
  relative: (target: string) => string,
): void {
  const oldBook = xmlFile(oldFiles, bookPath),
    bookRoot = oldBook ? parseXml(oldBook) : undefined;
  const bookPr = child(bookRoot, 'workbookPr')?.attrs ?? {};
  delete bookPr.date1904;
  const bookView = tag(
    'bookViews',
    {},
    tag('workbookView', {
      activeTab: json.activeSheetIndex ?? 0,
      firstSheet: json.startSheetIndex ?? 0,
      tabRatio: Number(json.tabStripRatio ?? 0.5) * 1000,
      showSheetTabs: json.tabStripVisible,
      showHorizontalScroll: json.showHorizontalScrollbar,
      showVerticalScroll: json.showVerticalScrollbar,
    }),
  );
  files[bookPath] =
    declaration +
    tag(
      'workbook',
      bookRoot?.attrs ?? { xmlns: MAIN, 'xmlns:r': REL },
      tag('workbookPr', bookPr) +
        bookView +
        tag('sheets', {}, sheetEntries.join('')) +
        namesXml(json, sheets) +
        tag('calcPr', {
          calcId: 0,
          calcMode: json.calculationMode === 1 ? 'manual' : 'auto',
          fullCalcOnLoad: 1,
          refMode: json.referenceStyle === 1 ? 'R1C1' : undefined,
          iterate: json.iterativeCalculation,
          iterateCount: json.iterativeCalculationMaximumIterations,
          iterateDelta: json.iterativeCalculationMaximumChange,
        }) +
        (bookRoot?.children
          .filter(
            (n) =>
              ![
                'workbookPr',
                'bookViews',
                'sheets',
                'definedNames',
                'calcPr',
              ].includes(n.name),
          )
          .map((n) => section(oldBook, n.name))
          .join('') ?? ''),
    );
  files[relsPath(bookPath)] = relationshipXml(bookRels);
  files['_rels/.rels'] = relationshipXml([
    { id: 'rId1', type: REL + '/officeDocument', target: bookPath },
  ]);
  files[stylesPath] = styles.xml();
  if (!files[themePath]) files[themePath] = themeXml(theme);
  files[sharedPath] =
    declaration +
    tag(
      'sst',
      { xmlns: MAIN, count: stringCount, uniqueCount: strings.length },
      strings
        .map((s) =>
          tag('si', {}, tag('t', { 'xml:space': 'preserve' }, escapeXml(s))),
        )
        .join(''),
    );
  if (hasDynamic) {
    const path =
      related(oldFiles, bookPath, 'sheetMetadata') || `${base}metadata.xml`;
    if (!files[path]) {
      const types = tag(
        'metadataTypes',
        { count: 1 },
        tag('metadataType', {
          name: 'XLDAPR',
          minSupportedVersion: 120000,
          copy: 1,
          pasteAll: 1,
          pasteValues: 1,
          merge: 1,
          splitFirst: 1,
          rowColShift: 1,
          clearFormats: 1,
          clearComments: 1,
          assign: 1,
          coerce: 1,
          cellMeta: 1,
        }),
      );
      const properties = tag('xda:dynamicArrayProperties', {
        fDynamic: 1,
        fCollapsed: 0,
      });
      const extension = tag(
        'ext',
        { uri: '{BDBB8CDC-FA1E-496E-A857-3C3F30C029C3}' },
        properties,
      );
      const future = tag(
        'futureMetadata',
        { name: 'XLDAPR', count: 1 },
        tag('bk', {}, tag('extLst', {}, extension)),
      );
      const cells = tag(
        'cellMetadata',
        { count: 1 },
        tag('bk', {}, tag('rc', { t: 1, v: 0 })),
      );
      files[path] =
        declaration +
        tag(
          'metadata',
          {
            xmlns: MAIN,
            'xmlns:xda':
              'http://schemas.microsoft.com/office/spreadsheetml/2017/dynamicarray',
          },
          types + future + cells,
        );
    }
    if (!bookRels.some((r) => r.type.endsWith('/sheetMetadata')))
      rid(bookRels, 'sheetMetadata', relative(path));
    files[relsPath(bookPath)] = relationshipXml(bookRels);
    parts.push({
      path,
      type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheetMetadata+xml',
    });
  }
  if (persons.size) {
    const pp = `${base}people.xml`;
    files[pp] =
      declaration +
      tag(
        'persons',
        {
          xmlns:
            'http://schemas.microsoft.com/office/spreadsheetml/2016/people',
        },
        [...persons.values()].map((a) => `<person ${a}/>`).join(''),
      );
    if (!bookRels.some((r) => r.type.endsWith('/people')))
      rid(bookRels, 'people', relative(pp));
    files[relsPath(bookPath)] = relationshipXml(bookRels);
    parts.push({ path: pp, type: 'application/vnd.ms-excel.person+xml' });
  }
  const typesXml = xmlFile(oldFiles, '[Content_Types].xml'),
    types = typesXml ? parseXml(typesXml) : undefined;
  const overrides = new Map(
    children(types, 'Override').map((n) => [
      n.attrs.PartName,
      n.attrs.ContentType,
    ]),
  );
  const contentTypes: Record<string, string> = {
    XLTX: 'application/vnd.openxmlformats-officedocument.spreadsheetml.template.main+xml',
    XLSM: 'application/vnd.ms-excel.sheet.macroEnabled.main+xml',
    XLTM: 'application/vnd.ms-excel.template.macroEnabled.main+xml',
  };
  overrides.set(
    '/' + bookPath,
    contentTypes[ext] ??
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml',
  );
  overrides.set(
    '/' + stylesPath,
    'application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml',
  );
  overrides.set(
    '/' + themePath,
    'application/vnd.openxmlformats-officedocument.theme+xml',
  );
  overrides.set(
    '/' + sharedPath,
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sharedStrings+xml',
  );
  parts.forEach((p) => overrides.set('/' + p.path, p.type));
  const defs = new Map(
    children(types, 'Default').map((n) => [
      n.attrs.Extension,
      n.attrs.ContentType,
    ]),
  );
  defs.set('rels', 'application/vnd.openxmlformats-package.relationships+xml');
  defs.set('xml', 'application/xml');
  defs.set('vml', 'application/vnd.openxmlformats-officedocument.vmlDrawing');
  mediaDefaults.forEach((t, e) => {
    if (!defs.has(e)) defs.set(e, t);
  });
  files['[Content_Types].xml'] =
    declaration +
    tag(
      'Types',
      { xmlns: 'http://schemas.openxmlformats.org/package/2006/content-types' },
      [...defs]
        .map(([Extension, ContentType]) =>
          tag('Default', { Extension, ContentType }),
        )
        .join('') +
        [...overrides]
          .filter(([p]) => files[p.slice(1)] !== undefined)
          .map(([PartName, ContentType]) =>
            tag('Override', { PartName, ContentType }),
          )
          .join(''),
    );
}
