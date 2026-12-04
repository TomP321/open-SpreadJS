import type { ExternalReferenceLike, PartialValuesMap, SheetMap, IoFileParser } from './io-reference-types.ts';
import { referencedValues } from './io-referenced-values.ts';

const fileParsers: IoFileParser[] = [];

/** @internal Used by the IO add-on (symbol-keyed, non-enumerable in Object.keys). */
export function registerFileParser(parser: IoFileParser): void {
  fileParsers.push(parser);
}

function errorFileResult(): { errorCode: number; errorMessage: string } {
  return { errorCode: 1, errorMessage: 'error file' };
}

/**
 * Loads referenced cells from external files using parsers registered by the optional I/O package.
 * @param refList External references with zero-based source ranges.
 * @param getFile Synchronous file lookup by filePath or, if absent, name. Exceptions propagate to the caller.
 * @param getPartialValuesSuccessCallback Receives a sparse file -> sheet -> row -> column value map.
 * @param getPartialValuesErrorCallback Receives a file-format error when parsing fails or no parser is registered.
 * @remarks An empty list or a list for which no file is returned invokes neither callback.
 */
export function getPartialValues(
  refList: ExternalReferenceLike[],
  getFile: (filePath: string) => File | Blob | null | undefined,
  getPartialValuesSuccessCallback: (externalValues: PartialValuesMap) => void,
  getPartialValuesErrorCallback: (errorMsg: unknown) => void,
): void {
  if (!Array.isArray(refList) || refList.length === 0) return; // trial: silent no-op
  // Trial calls getFile synchronously; a throwing getFile escapes the call.
  const entries: { path: string; ref: ExternalReferenceLike; file: File | Blob }[] = [];
  for (const ref of refList) {
    const path = ref.filePath || ref.name || '';
    const file = getFile(path);
    if (file) entries.push({ path, ref, file }); // trial skips null files without any callback
  }
  if (!entries.length) return;
  void (async () => {
    const values: PartialValuesMap = {};
    for (const { path, ref, file } of entries) {
      const sheetValues: SheetMap = {};
      try {
        if (!fileParsers.length) throw new Error('no file parser registered');
        for (const parser of fileParsers) {
          const parsed = await parser(file, [ref]);
          for (const [sheetName, cells] of Object.entries(parsed)) {
            const target = (sheetValues[sheetName] ??= {});
            for (const [row, rowCells] of Object.entries(cells)) {
              const targetRow = (target[row] ??= {});
              for (const [col, value] of Object.entries(rowCells)) {
                if (value !== undefined) targetRow[col] = value;
              }
            }
          }
        }
      } catch {
        getPartialValuesErrorCallback(errorFileResult());
        return;
      }
      const limited = referencedValues(ref, sheetValues);
      values[path] = Object.assign({}, values[path], limited);
    }
    getPartialValuesSuccessCallback(values);
  })();
}
