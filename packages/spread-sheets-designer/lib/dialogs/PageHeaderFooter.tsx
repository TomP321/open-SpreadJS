import React, { type FC } from 'react';
import { Button } from 'antd';
import { TemplateCheckbox } from './TemplateCheckbox.tsx';
import { DialogCombo } from './DialogCombo.tsx';
import { hfPresets, workbookName } from './header-footer-presets.ts';
import type { DesignerApi as Designer, DialogData } from '../designer-api.ts';
import type { PageSetupDraft } from '../page-setup.ts';
import { T } from './t.ts';
import { at } from './at.ts';
import { cultureDateLabel } from './culture-display.ts';

/** Header/Footer tab: preset selection, previews, custom editor and page-specific options. */
export interface PageHeaderFooterProps {
  data: DialogData;
  ctx: { designer: Designer };
  update: (path: string | undefined, value: unknown) => void;
}

export const PageHeaderFooter: FC<PageHeaderFooterProps> = ({
  data,
  ctx,
  update,
}) => {
  // The Page Setup command supplies header/footer sections and flags in the dynamic draft.
  const draft = (data.draft ?? {}) as Partial<PageSetupDraft>;
  const wb = ctx.designer.getWorkbook();
  const sheetName = wb.getActiveSheet().name();
  const dateLabel = cultureDateLabel(ctx.designer.gc);
  const presets = hfPresets(sheetName, dateLabel);
  const decode = (text: string | undefined): string =>
    String(text ?? '')
      .replace(/&P/g, '1')
      .replace(/&N/g, '?')
      .replace(/&A/g, sheetName)
      .replace(/&F/g, workbookName(wb) || 'Workbook')
      .replace(/&D/g, dateLabel);
  const hfText = (side: 'header' | 'footer'): string =>
    [draft[side]?.left, draft[side]?.center, draft[side]?.right]
      .filter(Boolean)
      .map(decode)
      .join('  ');
  const box = (side: 'header' | 'footer'): React.ReactElement => (
    <div
      className={`gc-hf-preview gc-hf-preview-${side}`}
      key={side}
      style={at(16, side === 'header' ? 22 : 221, 500, 31.5)}
    >
      <span className="gc-hf-preview-left">
        {decode(draft[side]?.left ?? '')}
      </span>
      <span className="gc-hf-preview-center">
        {decode(draft[side]?.center ?? '')}
      </span>
      <span className="gc-hf-preview-right">
        {decode(draft[side]?.right ?? '')}
      </span>
    </div>
  );
  const combo = (side: 'header' | 'footer'): React.ReactElement => {
    const current = draft[side] ?? { left: '', center: '', right: '' };
    const match = presets.find(
      (preset) =>
        preset.left === (current.left ?? '') &&
        preset.center === (current.center ?? '') &&
        preset.right === (current.right ?? ''),
    );
    let value = '(none)';
    if (match) value = match.label;
    else if (hfText(side)) value = 'custom';
    const options = match
      ? presets.map((preset) => ({ text: preset.label, value: preset.label }))
      : [
          { text: T('custom2', 'custom'), value: 'custom' },
          ...presets.map((preset) => ({
            text: preset.label,
            value: preset.label,
          })),
        ];
    return (
      <DialogCombo
        className={`gc-hf-select gc-hf-${side}-select`}
        style={at(10, side === 'header' ? 94 : 178, 504, 24)}
        ariaLabel={
          side === 'header' ? T('header', 'Header:') : T('footer', 'Footer:')
        }
        value={value}
        options={options}
        onChange={(next) => {
          const preset = presets.find((item) => item.label === String(next));
          if (preset)
            update(`draft.${side}`, {
              left: preset.left,
              center: preset.center,
              right: preset.right,
            });
          else if (String(next) === 'none')
            update(`draft.${side}`, { left: '', center: '', right: '' });
        }}
      />
    );
  };
  const custom = (side: 'header' | 'footer') => (): void => {
    ctx.designer.showCustomHeaderFooter(
      side,
      { ...(draft[side] ?? {}) },
      (values) => update(`draft.${side}`, values),
    );
  };
  return (
    <div className="gc-page-hf">
      {box('header')}
      <div className="gc-ps-label-text gc-hf-header-label" style={at(10, 80)}>
        {T('header', 'Header:')}
      </div>
      {combo('header')}
      <Button
        className="gc-ps-abs"
        style={at(120, 128, 130, 26)}
        onClick={custom('header')}
      >
        {T('customHeader', 'Custom Header...')}
      </Button>
      <Button
        className="gc-ps-abs"
        style={at(270, 128, 130, 26)}
        onClick={custom('footer')}
      >
        {T('customFooter', 'Custom Footer...')}
      </Button>
      <div className="gc-ps-label-text gc-hf-footer-label" style={at(10, 164)}>
        {T('footer', 'Footer:')}
      </div>
      {combo('footer')}
      {box('footer')}
      <div className="gc-ps-abs" style={at(11, 291, 300, 20)}>
        <TemplateCheckbox
          className="gc-ps-check gc-hf-check-odd gc-at-check-text-below"
          label={T('differentOddAndEvenPages', 'Different odd and even pages')}
          checked={!!draft.differentOddAndEvenPages}
          onChange={(v) => update('draft.differentOddAndEvenPages', v)}
        />
      </div>
      <div className="gc-ps-abs" style={at(11, 311, 300, 20)}>
        <TemplateCheckbox
          className="gc-ps-check gc-hf-check-first gc-at-check-text-below"
          label={T('differentFirstPage', 'Different first page')}
          checked={!!draft.differentFirstPage}
          onChange={(v) => update('draft.differentFirstPage', v)}
        />
      </div>
      <Button
        className="gc-page-preview gc-ps-abs"
        style={at(400, 378, 115, 26)}
        onClick={() => ctx.designer.print()}
      >
        {T('printPreview', 'Print Preview')}
      </Button>
    </div>
  );
};
