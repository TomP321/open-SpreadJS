import {
  arr,
  bool,
  cellPosition,
  normalFormula,
  obj,
  range,
  resolvePart,
  shiftFormula,
  type IoOptions,
  type RecordValue,
} from './common.ts';
import {
  child,
  children,
  descendants,
  elements,
  parseXml,
  parseXmlFast,
  scanRowXml,
  textOf,
  type XmlNode,
} from './xml.ts';
import { isDateFormat, readColor, readStyles, readTheme } from './styles.ts';
import {
  readZip,
  related,
  relationships,
  validatePackage,
  xmlFile,
  type Relationship,
} from './zip.ts';
import {
  readAutoFilter,
  readComments,
  readConditional,
  readTable,
  readThreadedComments,
  readValidations,
} from './features.ts';
import { readSheetDrawing } from './drawings.ts';
import {
  type XlsxResult,
  putCell,
  parseSpreadsheetText,
  outline,
  knownSheetSections,
} from './xlsx-common.ts';
import { resolveScaleExtremes } from './feature-conditional.ts';
function namesRead(
  node: XmlNode | undefined,
  sheets: RecordValue[],
  workbook: RecordValue,
): void {
  const names: RecordValue[] = [];
  for (const n of children(node, 'definedName')) {
    const a = n.attrs,
      formula = textOf(n);
    if (a.name === '_xlnm.Print_Area' || a.name === '_xlnm.Print_Titles') {
      const s = sheets[+(a.localSheetId ?? 0)];
      if (s) {
        const p = obj(s.printInfo);
        p[a.name === '_xlnm.Print_Area' ? 'printArea' : 'printTitles'] =
          formula;
        s.printInfo = p;
        s.names = [
          ...arr(s.names),
          {
            name: a.name.slice(6),
            formula: normalFormula(formula).replace(
              /'([A-Za-z_][A-Za-z\d_.]*)'!/g,
              '$1!',
            ),
            row: 0,
            col: 0,
          },
        ];
      }
      continue;
    }
    const entry = {
      name: a.name,
      formula: normalFormula(formula),
      row: 0,
      col: 0,
      ...(a.comment ? { comment: a.comment } : {}),
    };
    if (a.localSheetId !== undefined) {
      const s = sheets[+a.localSheetId];
      if (s) s.names = [...arr(s.names), entry];
    } else names.push(entry);
  }
  if (names.length) workbook.names = names;
}
export function readXlsx(
  bytes: Uint8Array,
  options: IoOptions = {},
): XlsxResult {
  const files = readZip(bytes);
  validatePackage(files);
  const bookPath = related(files, '', 'officeDocument'),
    book = parseXml(xmlFile(files, bookPath)),
    rels = relationships(files, bookPath),
    themePath = related(files, bookPath, 'theme'),
    theme = readTheme(xmlFile(files, themePath)),
    styles = readStyles(
      xmlFile(files, related(files, bookPath, 'styles')),
      theme,
    );
  const sharedPath = related(files, bookPath, 'sharedStrings'),
    strings = Array.from(elements(xmlFile(files, sharedPath), 'si'), (s) =>
      parseSpreadsheetText(parseXml(s)),
    );
  const sheetPaths: string[] = [],
    sheetPathsByName: RecordValue = {},
    warnings: string[] = [],
    sheets: RecordValue[] = [],
    inlineStrings: { row: number; col: number; value: string }[][] = [];
  const date1904 = bool(child(book, 'workbookPr')?.attrs.date1904),
    view = child(child(book, 'bookViews'), 'workbookView');
  const dateOffset = date1904 ? 1462 : 0;
  const json: RecordValue = {
    version: '19.2.5',
    sheetCount: 0,
    sheets: {},
    activeSheetIndex: +(view?.attrs.activeTab ?? 0),
  };
  if (view?.attrs.showSheetTabs !== undefined)
    json.tabStripVisible = bool(view.attrs.showSheetTabs);
  if (view?.attrs.tabRatio) json.tabStripRatio = +view.attrs.tabRatio / 1000;
  if (view?.attrs.showHorizontalScroll !== undefined)
    json.showHorizontalScrollbar = bool(view.attrs.showHorizontalScroll);
  if (view?.attrs.showVerticalScroll !== undefined)
    json.showVerticalScrollbar = bool(view.attrs.showVerticalScroll);
  for (const sn of children(child(book, 'sheets'), 'sheet')) {
    const rel = rels.find((r) => r.id === sn.attrs['r:id']);
    if (!rel || rel.external) throw new Error('Invalid sheet relationship');
    const path = resolvePart(bookPath, rel.target),
      xml = xmlFile(files, path);
    if (!xml) throw new Error('Missing sheet');
    if (!rel.type.endsWith('/worksheet')) {
      warnings.push(
        `${sn.attrs.name}: non-worksheet sheet is retained in archive but cannot be displayed`,
      );
      continue;
    }
    sheetPaths.push(path);
    sheetPathsByName[String(sn.attrs.name)] = path;
    inlineStrings.push([]);
    const index = sheets.length,
      data: RecordValue = {},
      rows: RecordValue = {},
      columns: RecordValue = {},
      rowStyles: RecordValue = {},
      colStyles: RecordValue = {},
      rowOutline: unknown[] = [],
      colOutline: unknown[] = [];
    // Solo la riga/cella corrente ha un albero XML; i metadati sono analizzati separatamente.
    const meta = parseXml(
      xml.replace(
        /<(?:\w+:)?sheetData\b[^>]*>[\s\S]*?<\/(?:\w+:)?sheetData>/,
        '<sheetData/>',
      ),
    );
    const sheetView = child(child(meta, 'sheetViews'), 'sheetView'),
      format = child(meta, 'sheetFormatPr')?.attrs ?? {},
      dimension = child(meta, 'dimension')?.attrs.ref;
    const dim = dimension
      ? range(dimension)
      : { row: 0, col: 0, rowCount: 200, colCount: 20 };
    let visibility = 1;
    if (sn.attrs.state === 'veryHidden') visibility = 2;
    else if (sn.attrs.state === 'hidden') visibility = 0;
    const s: RecordValue = {
      name: sn.attrs.name,
      index,
      order: index,
      visible: visibility,
      isSelected: bool(
        sheetView?.attrs.tabSelected,
        index === json.activeSheetIndex,
      ),
      rowCount: Math.max(1, dim.row + dim.rowCount),
      columnCount: Math.max(1, dim.col + dim.colCount),
      theme: 'Office2007',
      data: { dataTable: data },
      rows,
      columns,
      rowOutlines: outline(rowOutline),
      columnOutlines: outline(colOutline),
    };
    const defaults: RecordValue = {};
    if (format.defaultRowHeight)
      defaults.rowHeight = (+format.defaultRowHeight * 4) / 3;
    if (format.defaultColWidth)
      defaults.colWidth = Math.round(+format.defaultColWidth * 7);
    else defaults.colWidth = 64;
    s.defaults = defaults; // TASK 115 (excf probe): senza defaultColWidth le celle di riferimento misurano 64px
    if (options.includeStyles !== false && styles.styles[0])
      obj(s.data).defaultDataNode = { style: styles.styles[0] };
    const shared = new Map<
        string,
        { formula: string; row: number; col: number }
      >(),
      pending: { cell: RecordValue; si: string; row: number; col: number }[] =
        [];
    let lastRow = -1;
    for (const rowXml of elements(xml, 'row')) {
      const row =
          scanRowXml(rowXml) ?? parseXmlFast(rowXml) ?? parseXml(rowXml),
        r = row.attrs.r ? +row.attrs.r - 1 : lastRow + 1;
      lastRow = r;
      if (r < 0 || r > 1048575) throw new Error('Row out of bounds');
      const a = row.attrs,
        info: RecordValue = {};
      if (a.ht) info.size = (+a.ht * 4) / 3;
      if (bool(a.hidden)) info.visible = false;
      if (Object.keys(info).length) rows[r] = info;
      if (a.s !== undefined && options.includeStyles !== false)
        rowStyles[r] = { style: styles.styles[+a.s] };
      if (a.outlineLevel || a.collapsed)
        rowOutline[r] = {
          level: +(a.outlineLevel ?? 0) - 1,
          collapsed: bool(a.collapsed),
          viewCollapsed: bool(a.hidden) && +(a.outlineLevel ?? 0) > 0,
        };
      let lastCol = -1;
      for (const cn of children(row, 'c')) {
        const [cr, cc] = cn.attrs.r
          ? cellPosition(cn.attrs.r)
          : [r, lastCol + 1];
        lastCol = cc;
        const cell = putCell(data, cr, cc),
          v = child(cn, 'v'),
          f = child(cn, 'f'),
          type = cn.attrs.t,
          styleIndex = +(cn.attrs.s ?? 0),
          raw = textOf(v);
        if (v) {
          switch (type) {
            case 's': {
              if (strings[+raw] === undefined)
                throw new Error('Invalid shared-string index');
              cell.value = strings[+raw];
              break;
            }
            case 'b':
              cell.value = bool(raw);
              break;
            case 'e':
              cell.value = { error: raw };
              break;
            case 'str':
              cell.value = raw;
              break;
            case 'd': {
              const date = new Date(raw);
              if (!Number.isFinite(+date)) throw new Error('Invalid date');
              cell.value = `/OADate(${(+date - Date.UTC(1899, 11, 30)) / 86400000})/`;
              break;
            }
            default:
              if (raw !== '') {
                const num = +raw;
                if (!Number.isFinite(num)) throw new Error('Invalid number');
                cell.value = isDateFormat(
                  styles.formats[styleIndex] ?? 'General',
                )
                  ? `/OADate(${num + dateOffset})/`
                  : num;
              }
          }
        }
        if (type === 'inlineStr') {
          const inline = child(cn, 'is');
          cell.value = parseSpreadsheetText(inline);
          const runs = children(inline, 'r');
          if (runs.length)
            inlineStrings[index].push({
              row: cr,
              col: cc,
              value: parseSpreadsheetText(runs[runs.length - 1]),
            });
        }
        if (options.includeStyles !== false && cn.attrs.s !== undefined)
          cell.style = styles.styles[styleIndex] ?? {};
        if (f && options.includeFormulas !== false) {
          const formula = normalFormula(textOf(f));
          if (f.attrs.t === 'shared') {
            if (formula) {
              shared.set(f.attrs.si, { formula, row: cr, col: cc });
              cell.formula = formula;
            } else pending.push({ cell, si: f.attrs.si, row: cr, col: cc });
          } else cell.formula = formula;
          if (f.attrs.t === 'array' && f.attrs.ref) {
            const rect = range(f.attrs.ref);
            const dynamic =
              cn.attrs.cm !== undefined ||
              descendants(f, 'dynamicArrayProperties').length > 0;
            cell.arrayInfo = {
              ...rect,
              ...(dynamic ? { isDynamicArray: true } : {}),
            };
            if (!dynamic)
              cell.arrayFormula = {
                rowCount: rect.rowCount,
                colCount: rect.colCount,
              };
            else json.allowDynamicArray = true;
          }
        }
        s.rowCount = Math.max(Number(s.rowCount), cr + 1);
        s.columnCount = Math.max(Number(s.columnCount), cc + 1);
      }
    }
    for (const p of pending) {
      const master = shared.get(p.si);
      if (!master) throw new Error('Missing shared formula master');
      p.cell.formula = shiftFormula(
        master.formula,
        p.row - master.row,
        p.col - master.col,
      );
    }
    for (const n of children(child(meta, 'cols'), 'col')) {
      const a = n.attrs,
        min = +a.min - 1,
        max = +a.max - 1;
      if (min < 0 || max > 16383 || max < min)
        throw new Error('Column out of bounds');
      for (let c = min; c <= max; c++) {
        const info: RecordValue = {};
        if (a.width) info.size = Math.round(+a.width * 7);
        if (bool(a.hidden)) info.visible = false;
        if (Object.keys(info).length) columns[c] = info;
        if (a.style !== undefined && options.includeStyles !== false)
          colStyles[c] = { style: styles.styles[+a.style] };
        if (a.outlineLevel || a.collapsed)
          colOutline[c] = {
            level: +(a.outlineLevel ?? 0) - 1,
            collapsed: bool(a.collapsed),
            viewCollapsed: bool(a.hidden) && +(a.outlineLevel ?? 0) > 0,
          };
      }
    }
    if (Object.keys(rowStyles).length) obj(s.data).rowDataArray = rowStyles;
    if (Object.keys(colStyles).length) obj(s.data).columnDataArray = colStyles;
    if (sheetView) {
      const a = sheetView.attrs;
      if (a.zoomScale) s.zoomFactor = +a.zoomScale / 100;
      if (a.showZeros !== undefined) s.showZeros = bool(a.showZeros);
      if (a.rightToLeft !== undefined) s.rightToLeft = bool(a.rightToLeft);
      if (a.showGridLines !== undefined)
        s.gridline = {
          showHorizontalGridline: bool(a.showGridLines),
          showVerticalGridline: bool(a.showGridLines),
        };
      if (a.showRowColHeaders !== undefined) {
        s.rowHeaderVisible = bool(a.showRowColHeaders);
        s.colHeaderVisible = bool(a.showRowColHeaders);
      }
      const pane = child(sheetView, 'pane');
      if (pane && ['frozen', 'frozenSplit'].includes(pane.attrs.state)) {
        s.frozenRowCount = +(pane.attrs.ySplit ?? 0);
        s.frozenColCount = +(pane.attrs.xSplit ?? 0);
      }
      const top = pane?.attrs.topLeftCell ?? a.topLeftCell;
      if (top) {
        const [r, c] = cellPosition(top);
        s.topCellIndex = r;
        s.leftCellIndex = c;
      }
      const sels = children(sheetView, 'selection');
      if (sels.length) {
        const sn =
          sels.find((n) => n.attrs.pane === pane?.attrs.activePane) ?? sels[0];
        const active = cellPosition(sn.attrs.activeCell ?? 'A1');
        s.activeRow = active[0];
        s.activeCol = active[1];
        const selections = (sn.attrs.sqref ?? sn.attrs.activeCell ?? 'A1')
          .split(/\s+/)
          .map(range);
        s.selections = {
          ...Object.fromEntries(selections.map((x, i) => [i, x])),
          length: selections.length,
        };
      }
    }
    const sheetPr = child(meta, 'sheetPr');
    const tab = readColor(child(sheetPr, 'tabColor'), theme);
    if (tab) s.sheetTabColor = tab;
    const merges = children(child(meta, 'mergeCells'), 'mergeCell').map((n) =>
      range(n.attrs.ref),
    );
    if (merges.length) s.spans = merges;
    const protect = child(meta, 'sheetProtection');
    if (protect) {
      s.isProtected = bool(protect.attrs.sheet, true);
      const p: RecordValue = {};
      for (const k of [
        'insertRows',
        'insertColumns',
        'deleteRows',
        'deleteColumns',
        'sort',
        'autoFilter',
        'formatCells',
        'formatRows',
        'formatColumns',
        'objects',
        'scenarios',
        'selectLockedCells',
        'selectUnlockedCells',
      ])
        if (protect.attrs[k] !== undefined) {
          let key = 'allow' + k[0].toUpperCase() + k.slice(1);
          if (k === 'objects') key = 'allowEditObjects';
          else if (k === 'scenarios') key = 'allowEditScenarios';
          p[key] = !bool(protect.attrs[k]);
        }
      if (p.allowEditObjects === undefined)
        p.allowEditObjects = !bool(protect.attrs.objects);
      if (p.allowEditScenarios === undefined)
        p.allowEditScenarios = !bool(protect.attrs.scenarios);
      s.protectionOptions = p;
    }
    const sheetRels = relationships(files, path);
    for (const link of children(child(meta, 'hyperlinks'), 'hyperlink')) {
      const a = link.attrs,
        rel = sheetRels.find((r) => r.id === a['r:id']),
        url = rel?.target ?? (a.location ? '#' + a.location : '');
      const rect = range(a.ref);
      for (let r = rect.row; r < rect.row + rect.rowCount; r++)
        for (let c = rect.col; c < rect.col + rect.colCount; c++)
          putCell(data, r, c).hyperlink = {
            url,
            tooltip: a.tooltip ?? '',
            target: 0,
            command: '',
            drawUnderline: true,
            isVisited: false,
          };
    }
    const cp = related(files, path, 'comments');
    if (cp) s.comments = readComments(xmlFile(files, cp));
    const tcp = related(files, path, 'threadedComment');
    if (tcp) {
      const tc = readThreadedComments(
        xmlFile(files, tcp),
        related(files, bookPath, 'people')
          ? xmlFile(files, related(files, bookPath, 'people'))
          : undefined,
      );
      if (Object.keys(tc).length) {
        s.threadedComments = tc;
        // Excel duplica ogni thread nella raccolta dei commenti legacy ('[Threaded comment]…');
        // il riferimento sostituisce la copia con il thread, quindi va scartata allo stesso modo (TASK 115).
        if (arr(s.comments).length) {
          const at = new Set(
            Object.entries(tc).flatMap(([r, by]) =>
              Object.keys(obj(by)).map((c) => r + ',' + c),
            ),
          );
          s.comments = arr(s.comments).filter(
            (cm) =>
              !at.has(`${obj(cm).rowIndex},${obj(cm).colIndex}`) ||
              !/^\[Threaded comment\]/.test(String(obj(cm).text ?? '')),
          );
        }
      }
    }
    const dvs = readValidations(child(meta, 'dataValidations'));
    if (dvs.length) s.validations = dvs;
    if (options.includeStyles !== false) {
      const cfj = readConditional(
        children(meta, 'conditionalFormatting'),
        styles,
        warnings,
      );
      resolveScaleExtremes(cfj, data);
      s.conditionalFormats = cfj;
    }
    const tablePaths = children(child(meta, 'tableParts'), 'tablePart')
      .map((n) => sheetRels.find((r) => r.id === n.attrs['r:id']))
      .filter((r): r is Relationship => !!r && !r.external)
      .map((r) => resolvePart(path, r.target));
    if (tablePaths.length)
      s.tables = tablePaths.map((p) => readTable(xmlFile(files, p), warnings));
    // TASK 115: gli ancoraggi di grafici e immagini risiedono nel layer di disegno del foglio.
    const drawingPath = related(files, path, 'drawing');
    if (drawingPath && files[drawingPath]) {
      const drawn = readSheetDrawing(
        xmlFile(files, drawingPath),
        drawingPath,
        relationships(files, drawingPath),
        files,
        (p) => xmlFile(files, p),
        s,
        warnings,
      );
      if (drawn.shapes.length) s.shapes = [...arr(s.shapes), ...drawn.shapes];
      if (drawn.floatingObjects.length)
        s.floatingObjects = [
          ...arr(s.floatingObjects),
          ...drawn.floatingObjects,
        ];
    }
    const af = readAutoFilter(child(meta, 'autoFilter'));
    if (af) s.rowFilter = af;
    const p: RecordValue = obj(s.printInfo);
    for (const k of [
      'printOptions',
      'pageMargins',
      'pageSetup',
      'headerFooter',
    ]) {
      const n = child(meta, k);
      if (n)
        p[k] =
          k === 'headerFooter'
            ? {
                ...n.attrs,
                ...Object.fromEntries(
                  n.children.map((c) => [c.name, textOf(c)]),
                ),
              }
            : { ...n.attrs };
    }
    if (Object.keys(p).length) s.printInfo = p;
    for (const node of meta.children)
      if (!knownSheetSections.has(node.name) && node.name !== 'sheetData')
        warnings.push(`${s.name}: ${node.name} is retained as opaque XLSX XML`);
    for (const [r, row] of Object.entries(data))
      for (const [c, raw] of Object.entries(obj(row))) {
        void r;
        void c;
        const cell = obj(raw);
        if (Object.keys(cell).length === 0) delete obj(row)[c];
      }
    sheets.push(s);
    obj(json.sheets)[String(s.name)] = s;
    const progress = options.progress;
    if (typeof progress === 'function')
      progress({
        sheetName: s.name,
        step: 'loadSheet',
        progress:
          sheets.length /
          Math.max(1, children(child(book, 'sheets'), 'sheet').length),
      });
  }
  namesRead(child(book, 'definedNames'), sheets, json);
  json.sheetCount = sheets.length;
  const calc = child(book, 'calcPr');
  if (calc) {
    json.referenceStyle = calc.attrs.refMode === 'R1C1' ? 1 : 0;
    if (calc.attrs.iterate !== undefined)
      json.iterativeCalculation = bool(calc.attrs.iterate);
    if (calc.attrs.iterateCount)
      json.iterativeCalculationMaximumIterations = +calc.attrs.iterateCount;
    if (calc.attrs.iterateDelta)
      json.iterativeCalculationMaximumChange = +calc.attrs.iterateDelta;
  }
  for (const k of [
    'dynamicReferences',
    'calcOnDemand',
    'incrementalCalculation',
  ])
    if (options[k] !== undefined) json[k] = options[k];
  return {
    json,
    state: {
      archive: files,
      sheetPaths,
      sheetPathsByName,
      theme,
      inlineStrings,
      warnings: [...new Set(warnings)],
    },
  };
}
