import { Flex, Input, Typography } from 'antd';
import { useState, type FC } from 'react';
import { useDesigner } from '../store.ts';
import { importWorkbook } from '../designer-file.ts';
import { BackstageFlags } from './BackstageFlags.tsx';
import { BackstageField } from './BackstageField.tsx';
import { BigAction } from './BigAction.tsx';
import { FormatList } from './FormatList.tsx';
import {
  DEFAULT_FLAGS,
  IMPORT_EXCEL_FLAGS,
  IMPORT_EXCEL_GROUP_STARTS,
} from './flags.ts';
import { useBackstageText } from './useBackstageText.ts';
import type { BackstagePageProps } from './types.ts';

const csvFields: readonly (readonly [
  'rowDelimiter' | 'columnDelimiter' | 'fileEncoding',
  string,
])[] = [
  ['rowDelimiter', 'Row Delimiter'],
  ['columnDelimiter', 'Column Delimiter'],
  ['fileEncoding', 'File Encoding'],
];

/** Convert the literal escape sequences in delimiter inputs for IO. */
function unescapeDelimiters(value: string): string {
  return value.replace(/\\r/g, '\r').replace(/\\n/g, '\n');
}

export const ImportPage: FC<BackstagePageProps> = ({ active }) => {
  const d = useDesigner();
  const bs = useBackstageText();
  const [kind, setKind] = useState('excel');
  const [flags, setFlags] = useState({ ...DEFAULT_FLAGS.importExcel });
  const [password, setPassword] = useState('');
  const [csv, setCsv] = useState({
    rowDelimiter: '\\r\\n',
    columnDelimiter: ',',
    fileEncoding: 'UTF8',
  });
  if (!active) return null;
  const formats = [
    { key: 'excel', label: bs('excelFile', 'Excel File') },
    { key: 'csv', label: bs('csvFile', 'CSV File') },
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
        blankAfter="csv"
      />
      <Flex vertical className="gc-designer-backstage-setting-page">
        <Typography.Title level={4}>
          {formats.find((item) => item.key === kind)?.label}
        </Typography.Title>
        {kind !== 'json' && (
          <Typography.Text strong>
            {bs('openFlags', 'Open Flags')}
          </Typography.Text>
        )}
        {kind === 'excel' && (
          <>
            <BackstageFlags
              items={IMPORT_EXCEL_FLAGS}
              value={flags}
              onChange={setFlags}
              groupStarts={IMPORT_EXCEL_GROUP_STARTS}
            />
            <Input.Password
              aria-label={bs('password', 'Password')}
              placeholder={bs('password', 'Password')}
              value={password}
              onChange={(event) => setPassword(event.target.value)}
            />
            <BigAction
              icon="file-menu-import"
              label={bs('importExcelButton', 'Import Excel File')}
              onClick={() =>
                void importWorkbook(d, 'excel', { ...flags, password })
              }
            />
          </>
        )}
        {kind === 'csv' && (
          <>
            {csvFields.map(([key, fallback]) => (
              <BackstageField
                key={key}
                caption={bs(`csv.${key}`, fallback)}
                value={csv[key]}
                onChange={(value) => setCsv({ ...csv, [key]: value })}
              />
            ))}
            <BigAction
              icon="file-menu-import"
              label={bs('importCsvButton', 'Import CSV File')}
              onClick={() =>
                void importWorkbook(d, 'csv', {
                  rowDelimiter: unescapeDelimiters(csv.rowDelimiter),
                  columnDelimiter: csv.columnDelimiter,
                  encoding: csv.fileEncoding,
                })
              }
            />
          </>
        )}
        {kind === 'json' && (
          <BigAction
            icon="file-menu-import"
            label={bs('importJsonButton', 'Import SSJSON File')}
            onClick={() => void importWorkbook(d, 'json', {})}
          />
        )}
      </Flex>
    </Flex>
  );
};
