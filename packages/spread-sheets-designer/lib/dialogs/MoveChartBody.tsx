import type { FC } from 'react';
import { Input, theme } from 'antd';
import { TemplateRadio } from './TemplateRadio.tsx';
import { CustomRadioGroup } from './custom-widgets.tsx';
import { DialogCombo } from './DialogCombo.tsx';
import type { DialogData } from '../designer-api.ts';
import { T } from './t.ts';

/**
 * Move Chart dialog body (TASK 68): the trial offers "New sheet:" with a name
 * editor and "Object in:" with the sheet dropdown; the thumbnails are our own
 * SVGs. Data: { mode, newSheetName, sheetName, sheets, chartSheet }.
 */
export interface MoveChartBodyProps {
  data: DialogData;
  update: (path: string, value: unknown) => void;
}

export const MoveChartBody: FC<MoveChartBodyProps> = ({ data, update }) => {
  const mode = String(data.mode ?? 'object');
  const { token } = theme.useToken();
  return (
    <CustomRadioGroup className="gc-move-chart-body" name="gc-move-chart-mode">
      <div className="gc-move-chart-option">
        <svg
          className="gc-move-chart-thumb"
          style={{ width: token.controlHeight, height: token.controlHeight }}
          viewBox="0 0 36 30"
          aria-hidden="true"
        >
          <rect
            x="4"
            y="1"
            width="28"
            height="20"
            fill={token.colorBgContainer}
            stroke={token.colorBorder}
          />
          <rect x="8" y="12" width="4" height="6" fill={token.colorPrimary} />
          <rect x="15" y="8" width="4" height="10" fill={token.colorSuccess} />
          <rect x="22" y="10" width="4" height="8" fill={token.colorPrimary} />
          <path
            d="M1 22h34v7H1z"
            fill={token.colorBgContainer}
            stroke={token.colorBorder}
          />
        </svg>
        <TemplateRadio
          className="gc-radio"
          checked={mode === 'new'}
          label={T('newSheet', 'New sheet:')}
          onSelect={() => update('mode', 'new')}
        />
        <Input
          size="small"
          className="gc-move-chart-name"
          type="text"
          aria-label={T('newSheetName', 'New sheet name')}
          disabled={mode !== 'new'}
          value={String(data.newSheetName ?? '')}
          onChange={(event) => update('newSheetName', event.target.value)}
        />
      </div>
      <div className="gc-move-chart-option">
        <svg
          className="gc-move-chart-thumb"
          style={{ width: token.controlHeight, height: token.controlHeight }}
          viewBox="0 0 36 30"
          aria-hidden="true"
        >
          <rect
            x="2"
            y="2"
            width="32"
            height="26"
            fill={token.colorBgContainer}
            stroke={token.colorBorder}
          />
          <path
            d="M2 9h32M2 16h32M2 23h32M12 2v26M22 2v26"
            stroke={token.colorBorderSecondary}
          />
          <rect
            x="8"
            y="6"
            width="18"
            height="13"
            fill={token.colorBgContainer}
            stroke={token.colorBorder}
          />
          <rect x="11" y="12" width="3" height="5" fill={token.colorPrimary} />
          <rect x="16" y="9" width="3" height="8" fill={token.colorSuccess} />
          <rect x="21" y="11" width="3" height="6" fill={token.colorPrimary} />
        </svg>
        <TemplateRadio
          className="gc-radio"
          checked={mode !== 'new'}
          onSelect={() => update('mode', 'object')}
          label={T('objectIn', 'Object in:')}
        />
        <DialogCombo
          className="gc-move-chart-sheet"
          ariaLabel="Object in"
          disabled={mode === 'new'}
          value={String(data.sheetName ?? '')}
          options={
            /* The Move Chart command supplies sheet names in the dynamic template data. */ (
              (data.sheets as string[] | undefined) ?? []
            ).map((name) => ({ text: name, value: name }))
          }
          onChange={(next) => update('sheetName', String(next))}
        />
      </div>
    </CustomRadioGroup>
  );
};
