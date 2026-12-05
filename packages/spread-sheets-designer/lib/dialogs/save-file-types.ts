type Kind = 'excel' | 'csv' | 'json' | 'javascript' | 'pdf';

export interface FileTypeOption {
  ext: string;
  key: string;
  fallback: string;
}

export const SAVE_FILE_TYPES: Record<Kind, FileTypeOption[]> = {
  excel: [
    { ext: 'xlsx', key: 'saveTypeWorkbook', fallback: 'Workbook (*.xlsx)' },
    {
      ext: 'xltx',
      key: 'saveTypeWorkbookTemplate',
      fallback: 'Workbook Template (*.xltx)',
    },
    {
      ext: 'xlsm',
      key: 'saveTypeMacroWorkbook',
      fallback: 'Macro-Enabled Workbook (*.xlsm)',
    },
    {
      ext: 'xltm',
      key: 'saveTypeMacroTemplate',
      fallback: 'Macro-Enabled Template (*.xltm)',
    },
  ],
  csv: [{ ext: 'csv', key: 'saveTypeCsv', fallback: '.csv' }],
  json: [{ ext: 'ssjson', key: 'saveTypeSsjson', fallback: '.ssjson' }],
  javascript: [{ ext: 'js', key: 'saveTypeJs', fallback: '.js' }],
  pdf: [{ ext: 'pdf', key: 'saveTypePdf', fallback: 'PDF File (*.pdf)' }],
};
