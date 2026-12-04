import React, { type FC } from 'react';
import { Button, Input, Typography, theme } from 'antd';
import { TemplateCheckbox } from './TemplateCheckbox.tsx';
import { TemplateRadio } from './TemplateRadio.tsx';
import { RangePickerTrigger } from './RangePickerTrigger.tsx';
import { CustomRadioGroup } from './custom-widgets.tsx';
import { psLabel } from './page-setup-labels.ts';
import type { DesignerApi as Designer, DialogData } from '../designer-api.ts';
import { T } from './t.ts';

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
  const pickRow = (path: string, label: string): React.ReactElement => (
    <div className={`gc-sheet-pick gc-sheet-pick-${String(path.split('.')[1])}`} key={path}>
      <span className="gc-ps-label-text">{psLabel(label)}</span>
      <Input size="small" className="gc-page-range-input" aria-label={psLabel(label)} value={String(draft[path.split('.')[1]] ?? '')} onChange={(event) => update(path, event.target.value)} />
      <RangePickerTrigger className="gc-page-range-pick" tabIndex={0} data-dialog-default-enter onKeyDown={(event) => { if (event.key === ' ') event.preventDefault(); }} aria-label={psLabel(label)} title={psLabel(label)} onClick={() => {
        const range = ctx.designer.getWorkbook().getActiveSheet().getSelections?.()?.find(Boolean);
        if (range) update(path, `${String.fromCharCode(65 + Math.max(0, range.col))}${Math.max(0, range.row) + 1}:${String.fromCharCode(65 + Math.max(0, range.col + Math.max(1, range.colCount) - 1))}${Math.max(0, range.row + Math.max(1, range.rowCount) - 1)}`);
      }} />
    </div>
  );
  const orderIcon = (horizontal: boolean): React.ReactElement => (
    <svg className="gc-page-order-icon" style={{ width: token.controlHeight * 2, height: token.controlHeight }} viewBox="0 0 44 24" aria-hidden="true">
      {[2, 17, 32].map((x) => <g key={x}><rect x={x} y="2" width="10" height="20" fill={token.colorBgContainer} stroke={token.colorBorder} />{[6, 10, 14, 18].map((y) => <path key={y} d={`M${x} ${y}h10`} stroke={token.colorBorderSecondary} />)}</g>)}
      {horizontal
        ? <path d="M8 8v8h24" fill="none" stroke={token.colorPrimary} strokeWidth="2" />
        : <path d="M7 6v12M7 6h0" fill="none" stroke={token.colorPrimary} strokeWidth="2" />}
      <path d={horizontal ? 'M28 14l4 2-4 2z' : 'M7 4l3 4H4z'} fill={token.colorPrimary} />
    </svg>
  );
  return <div className="gc-page-sheet">
    <div className="gc-sheet-pick gc-sheet-print-area">
      <span className="gc-ps-label-text">{T('printArea', 'Print area:')}</span>
      <Input size="small" className="gc-page-range-input" aria-label={T('printArea', 'Print area:')} value={String(draft.printArea ?? '')} onChange={(event) => update('draft.printArea', event.target.value)} />
      <RangePickerTrigger className="gc-page-range-pick" tabIndex={0} data-dialog-default-enter onKeyDown={(event) => { if (event.key === ' ') event.preventDefault(); }} aria-label={T('printArea', 'Print area:')} title={T('printArea', 'Print area:')} onClick={() => {
        const range = ctx.designer.getWorkbook().getActiveSheet().getSelections?.()?.find(Boolean);
        if (range) update('draft.printArea', `${String.fromCharCode(65 + Math.max(0, range.col))}${Math.max(0, range.row) + 1}:${String.fromCharCode(65 + Math.max(0, range.col + Math.max(1, range.colCount) - 1))}${Math.max(0, range.row + Math.max(1, range.rowCount) - 1)}`);
      }} />
    </div>
    <Typography.Text strong>{T('printTitles', 'Print titles')}</Typography.Text>
    {pickRow('draft.repeatRows', 'Rows to repeat at top:')}
    {pickRow('draft.repeatColumns', 'Columns to repeat at left:')}
    <Typography.Text strong>{T('print', 'Print')}</Typography.Text>
    <div className="gc-sheet-checks">
      <TemplateCheckbox className="gc-ps-check gc-sheet-check" label={T('gridlines', 'Gridlines')} checked={!!draft.printGridlines} onChange={(v) => update('draft.printGridlines', v)} />
      <TemplateCheckbox className="gc-ps-check gc-sheet-check" label={T('showBorders', 'Show borders')} checked={!!draft.showBorder} onChange={(v) => update('draft.showBorder', v)} />
      <TemplateCheckbox className="gc-ps-check gc-sheet-check" label={T('blackAndWhite', 'Black and white')} checked={!!draft.blackAndWhite} onChange={(v) => update('draft.blackAndWhite', v)} />
      <TemplateCheckbox className="gc-ps-check gc-sheet-check" label={T('rowAndColumnHeadings', 'Row and column headings')} checked={!!draft.headings} onChange={(v) => update('draft.headings', v)} />
    </div>
    <Typography.Text strong>{T('pageOrder', 'Page order')}</Typography.Text>
    <CustomRadioGroup className="gc-ps-order">
      <TemplateRadio className="gc-ps-order-radio" label={T('downThenOver', 'Down, then over')} checked={Number(draft.pageOrder) !== 2} onSelect={() => update('draft.pageOrder', 1)} />
      <TemplateRadio className="gc-ps-order-radio" label={T('overThenDown', 'Over, then down')} checked={Number(draft.pageOrder) === 2} onSelect={() => update('draft.pageOrder', 2)} />
    </CustomRadioGroup>
    {orderIcon(Number(draft.pageOrder) === 2)}
    <div className="gc-page-preview-row"><Button className="gc-page-preview" onClick={() => ctx.designer.print()}>{T('printPreview', 'Print Preview')}</Button></div>
  </div>;
};
