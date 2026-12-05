import React, { type FC } from 'react';
import { Button, Input, theme } from 'antd';
import { TemplateCheckbox } from './TemplateCheckbox.tsx';
import { TemplateRadio } from './TemplateRadio.tsx';
import { RangePickerTrigger } from './RangePickerTrigger.tsx';
import { CustomRadioGroup } from './custom-widgets.tsx';
import { psLabel } from './page-setup-labels.ts';
import type { DesignerApi as Designer, DialogData } from '../designer-api.ts';
import { T } from './t.ts';
import { at } from './at.ts';

/** Sheet tab: print ranges, repeat titles, print options and page order. */
export interface PageSheetTabProps {
  data: DialogData;
  ctx: { designer: Designer };
  update: (path: string | undefined, value: unknown) => void;
}

export const PageSheetTab: FC<PageSheetTabProps> = ({ data, ctx, update }) => {
  // The Page Setup command supplies the print options in the dynamic draft.
  const draft = (data.draft ?? {}) as Record<string, unknown>;
  const { token } = theme.useToken();
  const orderIcon = (horizontal: boolean): React.ReactElement => (
    <svg
      className="gc-page-order-icon"
      style={{ width: 74, height: 48 }}
      viewBox="0 0 44 24"
      aria-hidden="true"
    >
      {[2, 17, 32].map((x) => (
        <g key={x}>
          <rect
            x={x}
            y="2"
            width="10"
            height="20"
            fill={token.colorBgContainer}
            stroke={token.colorBorder}
          />
          {[6, 10, 14, 18].map((y) => (
            <path
              key={y}
              d={`M${x} ${y}h10`}
              stroke={token.colorBorderSecondary}
            />
          ))}
        </g>
      ))}
      {horizontal ? (
        <path
          d="M8 8v8h24"
          fill="none"
          stroke={token.colorPrimary}
          strokeWidth="2"
        />
      ) : (
        <path
          d="M7 6v12M7 6h0"
          fill="none"
          stroke={token.colorPrimary}
          strokeWidth="2"
        />
      )}
      <path
        d={horizontal ? 'M28 14l4 2-4 2z' : 'M7 4l3 4H4z'}
        fill={token.colorPrimary}
      />
    </svg>
  );
  const pick = (
    path: string,
    label: string,
    box: React.CSSProperties,
    labelAt: React.CSSProperties,
  ): React.ReactElement => (
    <>
      <span className="gc-ps-label-text gc-ps-abs" style={labelAt}>
        {label}
      </span>
      <div className="gc-sheet-pick gc-ps-box" style={box}>
        <Input
          size="small"
          className="gc-page-range-input"
          aria-label={label}
          value={String(draft[path.split('.')[1]] ?? '')}
          onChange={(event) => update(path, event.target.value)}
        />
        <RangePickerTrigger
          className="gc-page-range-pick"
          tabIndex={0}
          data-dialog-default-enter
          onKeyDown={(event) => {
            if (event.key === ' ') event.preventDefault();
          }}
          aria-label={label}
          title={label}
          onClick={() => {
            const range = ctx.designer
              .getWorkbook()
              .getActiveSheet()
              .getSelections?.()
              ?.find(Boolean);
            if (range)
              update(
                path,
                `${String.fromCharCode(65 + Math.max(0, range.col))}${Math.max(0, range.row) + 1}:${String.fromCharCode(65 + Math.max(0, range.col + Math.max(1, range.colCount) - 1))}${Math.max(0, range.row + Math.max(1, range.rowCount) - 1)}`,
              );
          }}
        />
      </div>
    </>
  );
  const check = (
    label: string,
    path: string,
    top: number,
  ): React.ReactElement => (
    <div className="gc-ps-abs" style={at(21, top, 300, 20)}>
      <TemplateCheckbox
        className="gc-ps-check gc-sheet-check gc-at-check-text-below"
        label={label}
        checked={!!draft[path.split('.')[1]]}
        onChange={(v) => update(path, v)}
      />
    </div>
  );
  return (
    <div className="gc-page-sheet">
      {pick(
        'draft.printArea',
        T('printArea', 'Print area:'),
        at(106, 10, 420, 28),
        at(11, 15),
      )}
      <fieldset className="gc-label-line" style={at(8, 50, 526)}>
        <legend>{T('printTitles', 'Print titles')}</legend>
      </fieldset>
      {pick(
        'draft.repeatRows',
        psLabel('Rows to repeat at top:'),
        at(180, 70.7, 346, 28),
        at(20, 75.7),
      )}
      {pick(
        'draft.repeatColumns',
        psLabel('Columns to repeat at left:'),
        at(180, 109.7, 346, 28),
        at(20, 114.7),
      )}
      <fieldset className="gc-label-line" style={at(8, 147.7, 526)}>
        <legend>{T('print', 'Print')}</legend>
      </fieldset>
      {check(T('gridlines', 'Gridlines'), 'draft.printGridlines', 172.4)}
      {check(T('showBorders', 'Show borders'), 'draft.showBorder', 192.4)}
      {check(
        T('blackAndWhite', 'Black and white'),
        'draft.blackAndWhite',
        212.4,
      )}
      {check(
        T('rowAndColumnHeadings', 'Row and column headings'),
        'draft.headings',
        232.4,
      )}
      <fieldset className="gc-label-line" style={at(8, 263.4, 526)}>
        <legend>{T('pageOrder', 'Page order')}</legend>
      </fieldset>
      <div className="gc-ps-abs" style={at(19, 293, 200, 60)}>
        <CustomRadioGroup className="gc-ps-order">
          <TemplateRadio
            className="gc-ps-order-radio"
            label={T('downThenOver', 'Down, then over')}
            checked={Number(draft.pageOrder) !== 2}
            onSelect={() => update('draft.pageOrder', 1)}
          />
          <TemplateRadio
            className="gc-ps-order-radio"
            label={T('overThenDown', 'Over, then down')}
            checked={Number(draft.pageOrder) === 2}
            onSelect={() => update('draft.pageOrder', 2)}
          />
        </CustomRadioGroup>
      </div>
      <span className="gc-ps-abs" style={at(156, 302, 74, 48)}>
        {orderIcon(Number(draft.pageOrder) === 2)}
      </span>
      <Button
        className="gc-page-preview gc-ps-abs"
        style={at(400, 383, 115, 26)}
        onClick={() => ctx.designer.print()}
      >
        {T('printPreview', 'Print Preview')}
      </Button>
    </div>
  );
};
