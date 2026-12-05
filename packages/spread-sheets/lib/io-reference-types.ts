export interface ExternalReferenceLike {
  name: string;
  filePath?: string;
  items?: { source?: unknown }[];
}

export type CellMap = Record<string, Record<string, unknown>>;
export type SheetMap = Record<string, CellMap>;
export type PartialValuesMap = Record<string, SheetMap>;

export type IoFileParser = (
  file: Blob | File,
  refs: ExternalReferenceLike[],
) => Promise<SheetMap> | SheetMap;
