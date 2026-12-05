import { strToU8 } from 'fflate';
import { encryptXlsx } from './encryption.ts';
import {
  address,
  arr,
  obj,
  rangeAddress,
  relsPath,
  type IoOptions,
  type IoState,
  type RecordValue,
  type Rect,
} from './common.ts';
import {
  child,
  declaration,
  escapeXml,
  parseXml,
  section,
  tag,
} from './xml.ts';
import { defaultTheme, readTheme, StyleWriter, colorXml } from './styles.ts';
import {
  MAIN,
  related,
  relationships,
  relationshipXml,
  REL,
  writeZip,
  xmlFile,
  type Relationship,
} from './zip.ts';
import {
  commentsVml,
  commentsXml,
  threadedCommentsXml,
  writeAutoFilter,
  writeConditional,
  writeHyperlinks,
  writeTable,
  writeValidations,
} from './features.ts';
import { writeSheetDrawing } from './drawings.ts';
import { knownSheetSections } from './xlsx-common.ts';
import { topLevelRaw } from './xlsx-write-helpers.ts';
import { applyViewShift, autoMergeSpans } from './xlsx-view.ts';
import { writeRows } from './xlsx-write-rows.ts';
import { writePackageMetadata } from './xlsx-write-package.ts';
export function writeXlsx(
  json: RecordValue,
  options: IoOptions = {},
  state?: IoState,
): { bytes: Uint8Array; warnings: string[] } {
  // TASK 93: `password` cifra il pacchetto completo (Agile AES-256/SHA-512,
  // lo stesso formato decifrato dal nostro importatore). Le opzioni vista/intestazioni
  // vengono gestite durante la costruzione delle parti dei fogli sottostanti.
  const warnings: string[] = [],
    sheets = Object.values(obj(json.sheets))
      .map(obj)
      .sort((a, b) => Number(a.index ?? 0) - Number(b.index ?? 0));
  if (!sheets.length) throw new Error('Workbook has no sheets');
  if (options.rowHeadersAsFrozenColumns || options.columnHeadersAsFrozenRows)
    sheets.forEach((s, i) => {
      sheets[i] = applyViewShift(s, options);
    });
  const files: Record<string, Uint8Array | string> = { ...state?.archive },
    oldFiles = state?.archive ?? {},
    bookPath = state
      ? related(oldFiles, '', 'officeDocument')
      : 'xl/workbook.xml',
    base = bookPath.slice(0, bookPath.lastIndexOf('/') + 1),
    oldRels = state ? relationships(oldFiles, bookPath) : [];
  const themePath =
      related(oldFiles, bookPath, 'theme') || `${base}theme/theme1.xml`,
    stylesPath = related(oldFiles, bookPath, 'styles') || `${base}styles.xml`,
    sharedPath =
      related(oldFiles, bookPath, 'sharedStrings') ||
      `${base}sharedStrings.xml`;
  const theme = state ? readTheme(xmlFile(oldFiles, themePath)) : defaultTheme,
    styles = new StyleWriter(theme, xmlFile(oldFiles, stylesPath)),
    names = new Map<string, RecordValue>(
      arr(json.namedStyles).map((x) => [String(obj(x).name), obj(x)]),
    );
  const strings: string[] = [],
    stringIds = new Map<string, number>();
  let stringCount = 0;
  const shared = (s: string) => {
    stringCount++;
    const old = stringIds.get(s);
    if (old !== undefined) return old;
    const id = strings.length;
    strings.push(s);
    stringIds.set(s, id);
    return id;
  };
  const bookRels = oldRels.filter(
    (r) =>
      !['worksheet', 'styles', 'sharedStrings', 'theme', 'calcChain'].some(
        (k) => r.type.endsWith('/' + k),
      ),
  );
  const rid = (
    rels: Relationship[],
    type: string,
    target: string,
    external = false,
  ) => {
    let i = 1;
    while (rels.some((r) => r.id === 'rId' + i)) i++;
    const id = 'rId' + i;
    rels.push({ id, type: REL + '/' + type, target, external });
    return id;
  };
  const relative = (target: string) =>
    target.startsWith(base) ? target.slice(base.length) : '/' + target;
  rid(bookRels, 'styles', relative(stylesPath));
  rid(bookRels, 'theme', relative(themePath));
  rid(bookRels, 'sharedStrings', relative(sharedPath));
  const sheetEntries: string[] = [],
    parts: { path: string; type: string }[] = [];
  let tableId = 0,
    hasDynamic = false;
  const persons = new Map<string, string>();
  let chartNo = 0,
    imageNo = 0;
  const mediaDefaults = new Map<string, string>();
  const ext = String(options.excelFileType ?? 'XLSX').toUpperCase();
  if (!['XLSX', 'XLTX', 'XLSM', 'XLTM'].includes(ext))
    throw new Error(`NotImplemented: Excel file type ${ext}`);
  sheets.forEach((s, i) => {
    // I percorsi nell'archivio XLSX conservato sono stringhe indicizzate per nome del foglio.
    const path =
        (state?.sheetPathsByName?.[String(s.name)] as string | undefined) ??
        state?.sheetPaths[i] ??
        `${base}worksheets/sheet${i + 1}.xml`,
      oldXml = xmlFile(oldFiles, path),
      oldRoot = oldXml
        ? parseXml(
            oldXml.replace(
              /<(?:\w+:)?sheetData\b[^>]*>[\s\S]*?<\/(?:\w+:)?sheetData>/,
              '<sheetData/>',
            ),
          )
        : undefined;
    let visibility: string | undefined;
    if (s.visible === 0) visibility = 'hidden';
    else if (s.visible === 2) visibility = 'veryHidden';
    const id = rid(bookRels, 'worksheet', relative(path));
    sheetEntries.push(
      tag('sheet', {
        name: s.name,
        sheetId: i + 1,
        'r:id': id,
        state: visibility,
      }),
    );
    parts.push({
      path,
      type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml',
    });
    const rels = relationships(oldFiles, path).filter(
        (r) =>
          ![
            'hyperlink',
            'table',
            'comments',
            'vmlDrawing',
            'threadedComment',
            'drawing',
          ].some((k) => r.type.endsWith('/' + k)),
      ),
      data = obj(s.data),
      cells = obj(data.dataTable),
      sheetNames = new Map(names);
    arr(s.namedStyles).forEach((n) =>
      sheetNames.set(String(obj(n).name), obj(n)),
    );
    const { colXml, xmlRows, sharedRanges, defaults } = writeRows(
      s,
      i,
      options,
      styles,
      shared,
      sheetNames,
      cells,
      data,
      () => {
        hasDynamic = true;
      },
    );
    const countRows = Math.max(Number(s.rowCount ?? 200), 1),
      countCols = Math.max(Number(s.columnCount ?? 20), 1),
      fr = Number(s.frozenRowCount ?? 0),
      fc = Number(s.frozenColCount ?? 0),
      top = Number(s.topCellIndex ?? fr),
      left = Number(s.leftCellIndex ?? fc);
    let pane = 'topRight';
    if (fr && fc) pane = 'bottomRight';
    else if (fr) pane = 'bottomLeft';
    // Le selezioni nel JSON del core usano la struttura Rect.
    const sels = Object.entries(obj(s.selections))
      .filter(([k]) => k !== 'length')
      .map(([, v]) => rangeAddress(v as Rect));
    const view = tag(
      'sheetViews',
      {},
      tag(
        'sheetView',
        {
          workbookViewId: 0,
          tabSelected: Number(json.activeSheetIndex ?? 0) === i ? 1 : undefined,
          showGridLines:
            obj(s.gridline).showHorizontalGridline === false ||
            obj(s.gridline).showVerticalGridline === false
              ? 0
              : undefined,
          showRowColHeaders:
            s.rowHeaderVisible === false && s.colHeaderVisible === false
              ? 0
              : undefined,
          showZeros: s.showZeros === false ? 0 : undefined,
          rightToLeft: s.rightToLeft ? 1 : undefined,
          zoomScale:
            s.zoomFactor === undefined ? undefined : Number(s.zoomFactor) * 100,
          topLeftCell: address(fr ? 0 : top, fc ? 0 : left),
        },
        (fr || fc
          ? tag('pane', {
              xSplit: fc || undefined,
              ySplit: fr || undefined,
              topLeftCell: address(Math.max(fr, top), Math.max(fc, left)),
              activePane: pane,
              state: 'frozen',
            })
          : '') +
          tag('selection', {
            pane: fr || fc ? pane : undefined,
            activeCell: address(
              Number(s.activeRow ?? 0),
              Number(s.activeCol ?? 0),
            ),
            sqref: sels.join(' ') || 'A1',
          }),
      ),
    );
    const pr = tag(
      'sheetPr',
      {},
      (s.sheetTabColor ? colorXml(s.sheetTabColor, theme, 'tabColor') : '') +
        (child(oldRoot, 'sheetPr')
          ? section(section(oldXml, 'sheetPr'), 'outlinePr')
          : ''),
    );
    const protectionAttribute = (k: string) => {
      if (k === 'allowEditObjects') return 'objects';
      if (k === 'allowEditScenarios') return 'scenarios';
      return k[5].toLowerCase() + k.slice(6);
    };
    const protectionValue = (v: unknown) => (v ? 0 : 1);
    const protection = s.isProtected
      ? tag('sheetProtection', {
          ...child(oldRoot, 'sheetProtection')?.attrs,
          sheet: 1,
          ...Object.fromEntries(
            Object.entries(obj(s.protectionOptions))
              .filter(([k]) => k.startsWith('allow'))
              .map(([k, v]) => [protectionAttribute(k), protectionValue(v)]),
          ),
        })
      : '';
    // Gli intervalli uniti e quelli uniti automaticamente usano le stesse coordinate rettangolari.
    const spans = [
        ...arr(s.spans),
        ...(options.includeAutoMergedCells ? autoMergeSpans(s) : []),
      ],
      merge = spans.length
        ? tag(
            'mergeCells',
            { count: spans.length },
            spans
              .map((x) => tag('mergeCell', { ref: rangeAddress(x as Rect) }))
              .join(''),
          )
        : '';
    const tables = arr(s.tables).map((t) => {
      tableId++;
      const p = `${base}tables/table${tableId}.xml`;
      files[p] = writeTable(t, tableId, warnings);
      parts.push({
        path: p,
        type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.table+xml',
      });
      return tag('tablePart', { 'r:id': rid(rels, 'table', '/' + p) });
    });
    const hyperlinks = writeHyperlinks(cells, rels);
    let commentDrawing = '';
    if (arr(s.comments).length) {
      const p = `${base}comments${i + 1}.xml`,
        vml = `${base}drawings/comments${i + 1}.vml`;
      files[p] = commentsXml(s.comments);
      files[vml] = commentsVml(s.comments);
      rid(rels, 'comments', '/' + p);
      commentDrawing = tag('legacyDrawing', {
        'r:id': rid(rels, 'vmlDrawing', '/' + vml),
      });
      parts.push({
        path: p,
        type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.comments+xml',
      });
    }
    // TASK 115: grafici (`shapes` shapeType 8) e immagini (`floatingObjects` typeName '1')
    // sono in un layer di disegno per foglio con parti grafiche e media, come nell'export di riferimento.
    let drawingTag = '';
    const drawing = writeSheetDrawing(
      s,
      {
        file: (p, c) => {
          files[p] = c;
        },
        override: (p, t) => {
          parts.push({ path: p.slice(1), type: t });
        },
        default: (e, t) => {
          mediaDefaults.set(e, t);
        },
        nextChart: () => ++chartNo,
        nextImage: () => ++imageNo,
      },
      warnings,
    );
    if (drawing) {
      const dp = `${base}drawings/drawing${i + 1}.xml`;
      files[dp] = drawing.xml;
      files[relsPath(dp)] = relationshipXml(drawing.rels);
      parts.push({
        path: dp,
        type: 'application/vnd.openxmlformats-officedocument.drawing+xml',
      });
      drawingTag = tag('drawing', { 'r:id': rid(rels, 'drawing', '/' + dp) });
    }
    // Commenti in thread (TASK 115): scrive la parte MS threadedComments (+ la parte persone del workbook)
    // affinché i thread sopravvivano a import → export → import nel componente di riferimento.
    if (Object.keys(obj(s.threadedComments)).length) {
      const { comments: tXml, people: pXml } = threadedCommentsXml(
        obj(s.threadedComments),
      );
      const tp = `${base}threadedComments/threadedComment${i + 1}.xml`;
      files[tp] = tXml;
      const nextId = (list: Relationship[]) => {
        let n = 1;
        while (list.some((r) => r.id === 'rId' + n)) n++;
        return 'rId' + n;
      };
      rels.push({
        id: nextId(rels),
        type: 'http://schemas.microsoft.com/office/2017/10/relationships/threadedComment',
        target: `../threadedComments/threadedComment${i + 1}.xml`,
        external: false,
      });
      parts.push({
        path: tp,
        type: 'application/vnd.ms-excel.threadedcomments+xml',
      });
      for (const m of pXml.matchAll(/<person ([^>]*?personId="([^"]+)")\/>/g))
        persons.set(m[2], m[1]);
    }
    const print = obj(s.printInfo);
    let printXml = '';
    for (const k of [
      'printOptions',
      'pageMargins',
      'pageSetup',
      'headerFooter',
    ]) {
      const data = obj(print[k]);
      if (!Object.keys(data).length) continue;
      if (k === 'headerFooter') {
        const fields = [
          'oddHeader',
          'oddFooter',
          'evenHeader',
          'evenFooter',
          'firstHeader',
          'firstFooter',
        ];
        printXml += tag(
          k,
          Object.fromEntries(
            Object.entries(data).filter(([key]) => !fields.includes(key)),
          ),
          fields
            .filter((f) => data[f] !== undefined)
            .map((f) => tag(f, {}, escapeXml(data[f])))
            .join(''),
        );
      } else printXml += tag(k, data);
    }
    let af = '';
    if (s.rowFilter) {
      // Il JSON del filtro di riga del core contiene l'intervallo rettangolare senza intestazione.
      const r = obj(obj(s.rowFilter).range) as unknown as Rect;
      af = writeAutoFilter(s.rowFilter, {
        ...r,
        row: Math.max(0, r.row - 1),
        rowCount: r.rowCount + (r.row > 0 ? 1 : 0),
      });
    }
    const preserved = topLevelRaw(oldXml)
      .filter((n) => !knownSheetSections.has(n.name))
      .map((n) => n.raw)
      .join('');
    const rootAttrs = oldRoot?.attrs ?? { xmlns: MAIN, 'xmlns:r': REL };
    const sharedById = new Map(sharedRanges.map((m) => [m.id, m]));
    const rowXml = xmlRows
      .join('')
      .replace(/ref="__sheetsmith_shared_(\d+)__"/g, (_, id: string) => {
        const m = sharedById.get(+id)!;
        return `ref="${rangeAddress({ row: m.row, col: m.col, rowCount: m.lastRow - m.row + 1, colCount: 1 })}"`;
      });
    files[path] =
      declaration +
      tag(
        'worksheet',
        rootAttrs,
        pr +
          tag('dimension', {
            ref: `A1:${address(countRows - 1, countCols - 1)}`,
          }) +
          view +
          tag('sheetFormatPr', {
            defaultRowHeight: Number(defaults.rowHeight ?? 20) * 0.75,
            defaultColWidth:
              Math.floor((Number(defaults.colWidth ?? 62) / 7) * 256) / 256,
          }) +
          (colXml ? tag('cols', {}, colXml) : '') +
          tag('sheetData', {}, rowXml) +
          protection +
          af +
          merge +
          (options.includeStyles === false
            ? ''
            : writeConditional(s.conditionalFormats, styles, warnings)) +
          writeValidations(s.validations) +
          hyperlinks +
          printXml +
          drawingTag +
          commentDrawing +
          (tables.length
            ? tag('tableParts', { count: tables.length }, tables.join(''))
            : '') +
          preserved,
      );
    if (rels.length) files[relsPath(path)] = relationshipXml(rels);
    else delete files[relsPath(path)];
  });
  writePackageMetadata(
    json,
    sheets,
    files,
    oldFiles,
    bookPath,
    base,
    bookRels,
    stylesPath,
    themePath,
    sharedPath,
    styles,
    theme,
    strings,
    stringCount,
    sheetEntries,
    parts,
    hasDynamic,
    persons,
    mediaDefaults,
    ext,
    rid,
    relative,
  );
  if (options.losslessEditing !== false && state)
    warnings.push(...state.warnings);
  if (!state) {
    for (const s of sheets)
      for (const k of ['sparklineGroups', 'pivotTables', 'slicers'])
        if (arr(s[k]).length)
          warnings.push(`${s.name}: ${k} XLSX export is not mapped`);
  }
  const raw = writeZip(files);
  return {
    bytes: options.password ? encryptXlsx(raw, String(options.password)) : raw,
    warnings: [...new Set(warnings)],
  };
}
void strToU8;
