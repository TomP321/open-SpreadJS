import { TableSheet } from '../tablesheet/index.ts';
import { ReportSheet } from '../report/index.ts';
import type { Worksheet } from '../worksheet.ts';
import type { SheetTab } from '../workbook.ts';

/** True when the sheet is one of the workbook's sheet tabs (worksheets are not). */
export const isTabSheet = (sheet: Worksheet | undefined): sheet is SheetTab =>
  sheet instanceof TableSheet || sheet instanceof ReportSheet;
