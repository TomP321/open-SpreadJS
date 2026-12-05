import type { DesignerFindController } from './find-contracts.ts';
import type { SaveFileResult } from './file-contracts.ts';

export interface DesignerLifecycleCommands {
  /* lifecycle & versioning */
  subscribe(callback: () => void): () => void;
  getVersion(): number;

  /* config & commands (the base IDesignerCommandContext supplies getConfig,
   * getCommand, executeCommand, executeBuiltin, executeSpecial, runUndoable,
   * getCommandState, setCommandState, showDialog, closeDialog,
   * closeMessageBox, invalidate, refresh, ...) */
  invalidateNow(): void;
  searchCommands(
    query: string,
    limit?: number,
  ): { name: string; title: string; iconClass?: string }[];
  readonly recentCommands: string[];

  /* workbook */
  calculate(all: boolean): void;
  setCalculationMode(mode: 'automatic' | 'partial' | 'manual'): void;
  readonly calculationMode: 'automatic' | 'partial' | 'manual';

  findController: DesignerFindController;
  /** Range picker of the Function Arguments dialog (see the class member docs). */
  functionArgumentPicker(index: number, done: (address: string) => void): void;

  /* file operations (Backstage) */
  newWorkbook(): void;
  openFile(file?: File): Promise<void>;
  saveFile(asNew?: boolean): void;
  saveAs(): void;

  /** TASK 128: the backstage "Save File" dialog (File ▸ Export and the modified-file
   *  save-first confirmation). Resolves with the typed name + chosen Excel file type on OK,
   *  null on Cancel. @internal-ish: the official keeps this dialog internal to the designer. */
  openSaveFileDialog(
    kind: 'excel' | 'csv' | 'json' | 'javascript' | 'pdf',
  ): Promise<SaveFileResult | null>;
  closeSaveFileDialog(result: SaveFileResult | null): void;
}
