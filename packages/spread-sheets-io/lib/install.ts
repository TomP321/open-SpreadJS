import { decryptXlsx } from './encryption.ts';
import { isCompound } from './compound.ts';
import { csvSheet, writeCsv } from './csv.ts';
import {
  arr,
  obj,
  type IoOptions,
  type IoState,
  type RecordValue,
} from './common.ts';
import { readXlsx, writeXlsx } from './xlsx.ts';
import { defaultTheme } from './styles.ts';
import { readSjs, writeSjs } from './sjs.ts';
import { applyImportedMetadata } from './import-metadata.ts';
import { partialValuesParser, IO_PARSER_HOOK } from './partial-values.ts';
export interface IoWorkbook {
  toJSON(options?: RecordValue): RecordValue;
  fromJSON(data: object, options?: RecordValue): void | Promise<void>;
  getActiveSheetIndex(): number;
  getSheet(index: number): {
    name(): string;
    fromJSON(data: object): void;
    getRowCount(): number;
    getColumnCount(): number;
    getText(row: number, col: number): string;
  };
  calculate(): void;
}
export interface IoGC {
  Spread: {
    Sheets: { Workbook: { prototype: object }; IO?: Record<symbol, unknown> };
  };
}
export type IoCallback = (...args: unknown[]) => void;
const formatError = () => ({
  errorCode: 1,
  errorMessage: 'Incorrect file format.',
});
const state = new WeakMap<object, IoState>();
function report(messages: string[]): void {
  for (const message of new Set(messages))
    console.warn('NotImplemented: XLSX ' + message);
}
function validateOptions(o: IoOptions): void {
  // TASK 93: saveAsView / rowHeadersAsFrozenColumns / columnHeadersAsFrozenRows /
  // includeAutoMergedCells sono supportate in esportazione (vedi writeXlsx); in importazione
  // le opzioni inverse (frozenColumnsAsRowHeaders, ...) restano non supportate.
  for (const key of [
    'frozenColumnsAsRowHeaders',
    'frozenRowsAsColumnHeaders',
    'saveR1C1Formula',
    'incrementalLoad',
    'convertSheetTableToDataTable',
  ])
    if (o[key]) throw new Error(`NotImplemented: IO ${key}`);
}
function jsonOptions(o: IoOptions): RecordValue {
  return {
    ignoreStyle: o.includeStyles === false,
    ignoreFormula: o.includeFormulas === false,
    includeBindingSource: o.includeBindingSource,
    _ioOwnedData: true,
    _ioArrayInfo: true,
  };
}
function errorResult(error: unknown): RecordValue {
  if (error instanceof Error && error.message.startsWith('NotImplemented:')) {
    console.warn(error.message);
    return { errorCode: 0, errorMessage: error.message };
  }
  console.warn('[sheetsmith/spread-sheets-io] unexpected error', error);
  return formatError();
}
async function bytesOf(file: Blob): Promise<Uint8Array> {
  if (typeof file.arrayBuffer === 'function')
    return new Uint8Array(await file.arrayBuffer());
  // readAsArrayBuffer determina il tipo del risultato di FileReader in caso di successo.
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(new Uint8Array(reader.result as ArrayBuffer));
    reader.onerror = () => reject(reader.error);
    reader.readAsArrayBuffer(file);
  });
}
// TASK 128 (probe `.probe/t128-probe2.json`): un'etichetta CSV `encoding` sconosciuta
// (`System` del backstage) non fa fallire l'importazione: il riferimento decodifica in UTF-8.
function csvEncoding(value: unknown): string {
  const label = String(value ?? 'utf-8');
  try {
    new TextDecoder(label);
    return label;
  } catch {
    return 'utf-8';
  }
}
// TASK 128: i campi CSV sono convertiti dal parser di `setCsv` del core, sensibile alla cultura (hook interno
// `_csvParseField`), così `import` e `setCsv` salvano gli stessi valori e formati.
let csvFieldParser:
  ((raw: string) => { value: unknown; format?: string }) | undefined;
async function doImport(
  book: IoWorkbook,
  file: Blob,
  o: IoOptions,
): Promise<void> {
  validateOptions(o);
  let bytes = await bytesOf(file);
  const kind = o.fileType ?? 0;
  if (isCompound(bytes)) bytes = decryptXlsx(bytes, o.password);
  switch (kind) {
    case 0: {
      const result = readXlsx(bytes, o);
      // Core + I/O non include il modulo di stampa: conserva le relative parti internamente per l'esportazione.
      result.state.printInfo = Object.values(obj(result.json.sheets)).map(
        (s) => {
          const sheet = obj(s),
            print = obj(sheet.printInfo);
          delete sheet.printInfo;
          return print;
        },
      );
      result.state.printInfoByName = Object.fromEntries(
        Object.values(obj(result.json.sheets)).map((s) => {
          const sheet = obj(s),
            print = obj(sheet.printInfo);
          delete sheet.printInfo;
          return [String(sheet.name), print];
        }),
      );
      for (const [sheetIndex, cells] of (
        result.state.inlineStrings ?? []
      ).entries())
        for (const entry of cells) {
          const sheet = obj(Object.values(obj(result.json.sheets))[sheetIndex]);
          obj(obj(obj(obj(sheet.data).dataTable)[entry.row])[entry.col]).value =
            entry.value;
        }
      await book.fromJSON(result.json, jsonOptions(o));
      applyImportedMetadata(
        book,
        result.json,
        result.state.theme ?? defaultTheme,
      );
      state.set(book, result.state);
      report(result.state.warnings);
      break;
    }
    case 1: {
      const parsed: unknown = JSON.parse(new TextDecoder().decode(bytes));
      if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed))
        throw new Error('Invalid workbook JSON');
      await book.fromJSON(parsed, jsonOptions(o));
      state.delete(book);
      break;
    }
    case 2: {
      const text = new TextDecoder(csvEncoding(o.encoding)).decode(bytes),
        s = book.getSheet(book.getActiveSheetIndex());
      s.fromJSON(csvSheet(text, o, s.name(), csvFieldParser));
      state.delete(book);
      break;
    }
    default:
      throw new Error('Unknown file type');
  }
  if (o.fullRecalc) book.calculate();
}
async function doExport(book: IoWorkbook, o: IoOptions): Promise<Blob> {
  validateOptions(o);
  const kind = o.fileType ?? 0;
  if (kind === 2)
    return new Blob([writeCsv(book, o)], { type: 'text/plain;charset=utf-8' });
  const json = book.toJSON(jsonOptions(o));
  if (kind === 1)
    return new Blob([JSON.stringify(json)], {
      type: 'text/plain;charset=utf-8',
    });
  if (kind !== 0) throw new Error('Unknown file type');
  // I metadati di stampa conservati sono record JSON indicizzati per nome del foglio.
  const previous = state.get(book);
  if (previous?.printInfo || previous?.printInfoByName)
    Object.values(obj(json.sheets)).forEach((s, i) => {
      const name = String(obj(s).name);
      const print =
        (previous.printInfoByName?.[name] as RecordValue | undefined) ??
        previous.printInfo?.[i];
      if (print && Object.keys(print).length) obj(s).printInfo = print;
    });
  const result = writeXlsx(
    json,
    {
      ...o,
      displayText: (si: number, row: number, col: number) => {
        const sheet = book.getSheet(si);
        return sheet ? sheet.getText(row, col) : '';
      },
    },
    o.losslessEditing === false ? undefined : previous,
  );
  report(result.warnings);
  // Lo ZIP usa un buffer ArrayBuffer; i tipi di Blob escludono SharedArrayBuffer.
  return new Blob([result.bytes as Uint8Array<ArrayBuffer>], {
    type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  });
}
/**
 * Registra i metodi per i file sul prototipo Workbook dell'host e il parser XLSX dei valori
 * parziali, se l'host espone l'hook di registrazione.
 * Import/export gestiscono XLSX, SSJSON e CSV, open/save gestiscono SJS (open inoltra anche i file
 * con estensione Excel a import). Successo ed errore sono comunicati tramite callback;
 * l'export CSV/SSJSON può essere sincrono, mentre la lettura dei Blob è asincrona.
 * @param {IoGC} GC - Core del foglio di calcolo condiviso con l'applicazione.
 */
export function install(GC: IoGC): void {
  const proto = GC.Spread.Sheets.Workbook.prototype;
  // L'hook CSV interno del core viene letto al di fuori del contratto pubblico IoGC.
  const parseHook = (GC.Spread.Sheets as Record<string, unknown>)[
    '_csvParseField'
  ];
  // L'hook dell'host ha questa firma del parser, non esprimibile con il narrowing tramite typeof function.
  if (typeof parseHook === 'function')
    csvFieldParser = parseHook as (raw: string) => {
      value: unknown;
      format?: string;
    };
  Object.defineProperty(proto, 'import', {
    configurable: true,
    writable: true,
    value: function (
      this: IoWorkbook,
      file: Blob | undefined,
      success?: IoCallback,
      error?: IoCallback,
      options: IoOptions = {},
    ) {
      if (!file) return;
      if (!(file instanceof Blob)) {
        error?.(formatError());
        return;
      }
      // La lettura del Blob rende asincrone le callback, anche se il contenuto non è valido.
      void doImport(this, file, options ?? {}).then(
        () => success?.((options?.fileType ?? 0) === 0 ? {} : 'file loaded'),
        (e) =>
          error?.(
            e && typeof e === 'object' && 'errorCode' in e ? e : errorResult(e),
          ),
      );
    },
  });
  Object.defineProperty(proto, 'export', {
    configurable: true,
    writable: true,
    value: function (
      this: IoWorkbook,
      success?: IoCallback,
      error?: IoCallback,
      options: IoOptions = {},
    ) {
      const o = options ?? {},
        kind = o.fileType ?? 0;
      if (kind !== 0 && kind !== 1 && kind !== 2) return;
      if (kind === 1 || kind === 2) {
        try {
          validateOptions(o);
          const text =
            kind === 1
              ? JSON.stringify(this.toJSON(jsonOptions(o)))
              : writeCsv(this, o);
          success?.(new Blob([text], { type: 'text/plain;charset=utf-8' }));
        } catch (e) {
          error?.(errorResult(e));
        }
        return;
      }
      void doExport(this, o).then(
        (blob) => success?.(blob),
        (e) => error?.(errorResult(e)),
      );
    },
  });
  Object.defineProperty(proto, 'open', {
    configurable: true,
    writable: true,
    value: function (
      this: IoWorkbook,
      file: Blob,
      success?: IoCallback,
      error?: IoCallback,
      options: IoOptions = {},
    ) {
      // File è un sottotipo di Blob; Blob senza nome segue il percorso SJS.
      if (!file) return;
      const name = (file as File).name ?? '';
      if (/\.(?:xlsx|xltx|xlsm|xltm)$/i.test(name)) {
        Reflect.get(this, 'import').call(this, file, success, error, {
          ...options,
          fileType: 0,
        });
        return;
      }
      void (async () => {
        validateOptions(options);
        const result = readSjs(await bytesOf(file), options);
        await this.fromJSON(result.json, jsonOptions(options));
        applyImportedMetadata(
          this,
          result.json,
          result.state.theme ?? defaultTheme,
        );
        state.set(this, result.state);
        report(result.state.warnings);
        if (options.fullRecalc) this.calculate();
      })().then(
        () => success?.({}),
        (e) => error?.(errorResult(e)),
      );
    },
  });
  // Lo ZIP usa un buffer ArrayBuffer (Blob esclude SharedArrayBuffer).
  Object.defineProperty(proto, 'save', {
    configurable: true,
    writable: true,
    value: function (
      this: IoWorkbook,
      success?: IoCallback,
      error?: IoCallback,
      options: IoOptions = {},
    ) {
      void Promise.resolve()
        .then(() => {
          validateOptions(options);
          const result = writeSjs(
            this.toJSON(jsonOptions(options)),
            options,
            state.get(this),
          );
          report(result.warnings);
          return new Blob([result.bytes as Uint8Array<ArrayBuffer>], {
            type: 'application/zip',
          });
        })
        .then(
          (blob) => success?.(blob),
          (e) => error?.(errorResult(e)),
        );
    },
  });
  const hook = GC.Spread.Sheets.IO?.[IO_PARSER_HOOK];
  // Il simbolo dell'host identifica la callback di registrazione del parser.
  if (typeof hook === 'function')
    (hook as (parser: unknown) => void)(partialValuesParser);
}
void arr;
void obj;
