import { Flex, Typography } from 'antd';
import { useState, type FC } from 'react';
import { useDesigner } from '../store.ts';
import { exportWorkbook } from '../designer-file.ts';
import { BackstageFlags } from './BackstageFlags.tsx';
import { BigAction } from './BigAction.tsx';
import { FormatList } from './FormatList.tsx';
import { SheetSelect } from './SheetSelect.tsx';
import { CsvExportFields } from './CsvExportFields.tsx';
import { PdfExportFields } from './PdfExportFields.tsx';
import {
  DEFAULT_FLAGS,
  EXPORT_EXCEL_FLAGS,
  EXPORT_EXCEL_GROUP_STARTS,
} from './flags.ts';
import { useBackstageText } from './useBackstageText.ts';
import type { BackstagePageProps } from './types.ts';

export const ExportPage: FC<BackstagePageProps> = ({ active }) => {
  const d = useDesigner();
  const bs = useBackstageText();
  const [kind, setKind] = useState('excel');
  const [flags, setFlags] = useState({ ...DEFAULT_FLAGS.exportExcel });
  const firstSheet = d.getWorkbook().getActiveSheet();
  const [csv, setCsv] = useState<Record<string, string>>({
    sheetIndex: String(
      firstSheet ? d.getWorkbook().getSheetIndex(firstSheet.name()) : 0,
    ),
    row: '0',
    column: '0',
    rowCount: String(firstSheet?.getRowCount() ?? 200),
    columnCount: String(firstSheet?.getColumnCount() ?? 20),
    rowDelimiter: '',
    columnDelimiter: ',',
  });
  const [pdfMeta, setPdfMeta] = useState<Record<string, string>>({
    title: '',
    author: '',
    application: '',
    subject: '',
    keywords: '',
  });
  const [pdfSheet, setPdfSheet] = useState('all');
  if (!active) return null;
  const handleExport = async (
    format: 'excel' | 'csv' | 'json' | 'javascript' | 'pdf',
    options: Record<string, unknown> = {},
  ): Promise<void> => {
    const saved = await d.openSaveFileDialog(format);
    if (!saved) return;
    await exportWorkbook(d, format, {
      ...options,
      fileName: saved.fileName,
      excelFileType: saved.excelFileType,
    });
  };
  const formats = [
    { key: 'excel', label: bs('excelFile', 'Excel File') },
    { key: 'csv', label: bs('csvFile', 'CSV File') },
    { key: 'pdf', label: bs('pdfFile', 'PDF File') },
    { key: 'json', label: bs('jsonObsolete', 'SpreadJS JSON (obsolete)') },
  ];
  return (
    <Flex
      align="start"
      className="gc-designer-backstage-format-page gc-designer-backstage-tall-title"
    >
      <FormatList
        items={formats}
        value={kind}
        onChange={setKind}
        blankAfter="pdf"
      />
      <Flex vertical className="gc-designer-backstage-setting-page">
        <Typography.Title level={4}>
          {formats.find((item) => item.key === kind)?.label}
        </Typography.Title>
        {kind === 'excel' && (
          <>
            <Typography.Text strong>
              {bs('saveFlags', 'Save Flags')}
            </Typography.Text>
            <BackstageFlags
              items={EXPORT_EXCEL_FLAGS}
              value={flags}
              onChange={setFlags}
              groupStarts={EXPORT_EXCEL_GROUP_STARTS}
            />
            <BigAction
              icon="file-menu-export"
              label={bs('exportExcelButton', 'Export Excel File')}
              onClick={() => void handleExport('excel', flags)}
            />
          </>
        )}
        {kind === 'csv' && (
          <>
            <CsvExportFields value={csv} onChange={setCsv} />
            <BigAction
              icon="file-menu-export"
              label={bs('exportCsvButton', 'Export CSV File')}
              onClick={() => void handleExport('csv', { ...csv })}
            />
          </>
        )}
        {kind === 'pdf' && (
          <>
            <PdfExportFields value={pdfMeta} onChange={setPdfMeta} />
            <Typography.Text strong>
              {bs('exportSettings', 'Export Settings')}
            </Typography.Text>
            <SheetSelect value={pdfSheet} onChange={setPdfSheet} />
            <BigAction
              icon="file-menu-export"
              label={bs('exportPdfButton', 'Export PDF File')}
              onClick={() =>
                void handleExport('pdf', { ...pdfMeta, sheet: pdfSheet })
              }
            />
          </>
        )}
        {kind === 'json' && (
          <>
            <BackstageFlags
              items={[['includePivotCache', 'Save external source pivotCache']]}
              value={flags}
              onChange={setFlags}
            />
            <Flex wrap="wrap" gap="small">
              <BigAction
                icon="file-menu-export"
                label={bs('exportJsonButton', 'Export SSJSON File')}
                onClick={() => void handleExport('json', { ...flags })}
              />
              <BigAction
                icon="file-menu-export"
                label={bs('exportJsButton', 'Export Javascript File')}
                onClick={() => void handleExport('javascript', {})}
              />
            </Flex>
            <SheetSelect value={pdfSheet} onChange={setPdfSheet} />
          </>
        )}
      </Flex>
    </Flex>
  );
};
