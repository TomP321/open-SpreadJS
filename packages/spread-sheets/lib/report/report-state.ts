import type { Worksheet } from '../worksheet.ts';
import type { DataManager } from '../data/index.ts';
import type { TemplateSheet, TemplateCell } from './template.ts';
import type { ReportChanges, Field, RecordRef } from './changes.ts';
import type { ReportSheet } from './report.ts';

export type Mode = 'Design' | 'Preview' | 'PaginatedPreview';
export type Row = Record<string, unknown>;
export type Entry = [number, number, TemplateCell];

export interface ReportState extends Worksheet {
  template: TemplateSheet;
  changes: ReportChanges;
  data?: DataManager;
  mode: Mode;
  params: Row;
  height: number;
  width: number;
  pages: number;
  generatedSpans: [number, number][];
  sourceCells: Map<string, TemplateCell>;
  cellOrigins: Map<string, [number, number][]>;
  collapsed: Set<string>;
  contextExtents: Map<string, number>;
  columnExtents: Map<string, number>;
  phantomOrigins: Map<
    string,
    { value: unknown; rowCount: number; colCount: number }[]
  >;
  collapseHiddenRows: Map<number, boolean>;
  collapseHiddenColumns: Map<number, boolean>;
  collapseModes: Map<string, 'toggle' | 'descendant' | 'initial'>;
  contextParents(): Map<TemplateCell, Set<TemplateCell>>;
  templateOf(row: number, col: number): [number, number] | undefined;
  boundDataRows(): number[];
  resolveRecord(
    row: number,
    fields: Field[],
    forDelete: boolean,
  ): RecordRef | undefined;
  resolveCovering(
    row: number,
    field: { dbColumnName: string; formula: string },
  ): unknown;
  applyCollapse(): void;
  recordOrigin(row: number, col: number, r: number, c: number): void;
  singleColumnPageRange(
    page: number,
    chunks: number,
    recordCount: number,
    perPage: number,
  ): [number, number];
}

export function reportState(report: ReportSheet): ReportState {
  // The helpers operate on the same receiver, preserving live private state
  // even during sheet events. TypeScript cannot expose private members structurally.
  return report as unknown as ReportState;
}
