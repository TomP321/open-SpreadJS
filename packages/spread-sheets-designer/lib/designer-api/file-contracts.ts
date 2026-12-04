/**
 * TASK 128: state of the backstage "Save File" dialog the official shows before every
 * File ▸ Export action (File Name input + File Type combo + OK/Cancel). TASK 159: PDF too —
 * the trial's Export PDF button opens the same dialog (probe `.probe/t159/w1-file.json`).
 */
export interface SaveFileDialogState {
  kind: 'excel' | 'csv' | 'json' | 'javascript' | 'pdf';
  nonce: number;
}
/** Result the Save File dialog hands back on OK (null on Cancel). */
export interface SaveFileResult {
  fileName: string;
  excelFileType: string;
}
