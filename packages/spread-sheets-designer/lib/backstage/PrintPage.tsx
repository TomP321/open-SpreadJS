import { Button, Flex, Typography } from 'antd';
import { useState, type FC } from 'react';
import { useDesigner } from '../store.ts';
import { DesignerIcon } from '../icons.tsx';
import { readPrintSettings } from './print-settings-model.ts';
import { showPageSetup } from '../designer-print.ts';
import { BigAction } from './BigAction.tsx';
import { NumberSpin } from './NumberSpin.tsx';
import { SettingSelect } from './SettingSelect.tsx';
import { PrintSettings } from './PrintSettings.tsx';
import { PrintPreviewPane } from './PrintPreviewPane.tsx';
import { useBackstageText } from './useBackstageText.ts';
import type { BackstagePageProps } from './types.ts';

export const PrintPage: FC<BackstagePageProps> = ({ active }) => {
  const d = useDesigner();
  const bs = useBackstageText();
  const [printScope, setPrintScope] = useState('active');
  const [printFrom, setPrintFrom] = useState('');
  const [printTo, setPrintTo] = useState('');
  const [printTick, setPrintTick] = useState(0);
  if (!active) return null;
  const { orientationLabel, paperKind, scaling } = readPrintSettings(d);

  const handlePrint = (): void => {
    const workbook = d.getWorkbook();
    if (typeof workbook.print !== 'function') {
      d.showMessageBox(
        bs('printUnavailable', 'Printing is not available in this build.'),
        bs('printTitle', 'Print'),
        3,
      );
      return;
    }
    workbook.print(
      printScope === 'all' ? undefined : d.getWorkbook().getActiveSheetIndex(),
    );
  };

  let scopeLabel = bs('printActiveSheets', 'Print Active Sheets');
  if (printScope === 'all')
    scopeLabel = bs('printAllSheets', 'Print All Sheets');
  if (printScope === 'selection')
    scopeLabel = bs('printSelection', 'Print Selection');
  return (
    <Flex className="gc-designer-backstage-print-page">
      <Flex vertical className="gc-designer-backstage-print-settings">
        <BigAction
          icon="file-menu-print"
          label={bs('printButton', 'Print')}
          onClick={handlePrint}
          className="gc-designer-backstage-print-button"
        />
        <Typography.Title level={4}>
          {bs('settings', 'Settings')}
        </Typography.Title>
        <SettingSelect
          icon={<DesignerIcon className="file-menu-print-sheets" size={30} />}
          text={scopeLabel}
          sub={bs('printActiveSheetsHint', 'Only print the active sheets')}
          value={printScope}
          onChange={(next) => {
            setPrintScope(next);
            setPrintTick((tick) => tick + 1);
          }}
          items={[
            {
              key: 'active',
              text: bs('printActiveSheets', 'Print Active Sheets'),
              sub: bs('printActiveSheetsHint', 'Only print the active sheets'),
            },
            {
              key: 'all',
              text: bs('printAllSheets', 'Print All Sheets'),
              sub: bs('printAllSheetsHint', 'Print all the sheets'),
            },
            {
              key: 'selection',
              text: bs('printSelection', 'Print Selection'),
              sub: bs('printSelectionHint', 'Print only the selection'),
            },
          ]}
        />
        <Flex align="center" className="gc-designer-backstage-print-pages">
          <Typography.Text>{bs('pages', 'Pages:')}</Typography.Text>
          <NumberSpin
            label={bs('pages', 'Pages:')}
            value={printFrom}
            onChange={(next) => {
              setPrintFrom(next);
              setPrintTick((tick) => tick + 1);
            }}
          />
          <Typography.Text>{bs('to', 'to')}</Typography.Text>
          <NumberSpin
            label={bs('to', 'to')}
            value={printTo}
            onChange={(next) => {
              setPrintTo(next);
              setPrintTick((tick) => tick + 1);
            }}
          />
        </Flex>
        <PrintSettings />
        <Button
          type="link"
          className="gc-designer-backstage-page-setup"
          onClick={() => showPageSetup(d, 'page')}
        >
          {bs('pageSetup', 'Page Setup')}
        </Button>
      </Flex>
      <PrintPreviewPane
        d={d}
        scope={printScope}
        from={printFrom}
        to={printTo}
        tick={
          printTick +
          (orientationLabel === 'landscape' ? 2 : 0) +
          paperKind +
          (scaling === 'fit' ? 1000 : 0)
        }
        ofLabel={bs('of', 'of')}
      />
    </Flex>
  );
};
