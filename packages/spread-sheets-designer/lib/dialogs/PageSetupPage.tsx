import type { FC } from 'react';
import { Button, Divider, Typography } from 'antd';
import { TemplateRadio } from './TemplateRadio.tsx';
import { PageSetupSpinner } from './PageSetupSpinner.tsx';
import { CustomRadioGroup } from './custom-widgets.tsx';
import { DialogCombo } from './DialogCombo.tsx';
import type { DesignerApi as Designer, DialogData } from '../designer-api.ts';
import { PAPER_ITEMS, type PageSetupDraft } from '../page-setup.ts';
import { T } from './t.ts';

/** Page Setup: orientation, scaling, paper size, quality and first-page draft. */
export interface PageSetupPageProps {
  data: DialogData;
  ctx: { designer: Designer };
  update: (path: string | undefined, value: unknown) => void;
}

export const PageSetupPage: FC<PageSetupPageProps> = ({ data, ctx, update }) => {
  // The Page Setup command supplies the page options in the dynamic draft.
  const draft = (data.draft ?? {}) as Partial<PageSetupDraft>;
  const scaling = String(draft.scaling ?? 'adjust');
  return <div className="gc-page-setup-page">
    <Typography.Text strong>{T('orientation', 'Orientation')}</Typography.Text>
    <CustomRadioGroup className="gc-ps-orientation" name="gc-ps-orientation">
      <TemplateRadio label={T('portrait', 'Portrait')} checked={Number(draft.orientation) !== 2} onSelect={() => update('draft.orientation', 1)} />
      <TemplateRadio label={T('landscape', 'Landscape')} checked={Number(draft.orientation) === 2} onSelect={() => update('draft.orientation', 2)} />
    </CustomRadioGroup>
    <Typography.Text strong>{T('scaling', 'Scaling')}</Typography.Text>
    <div className="gc-ps-scaling">
      <CustomRadioGroup className="gc-ps-scaling-radios">
        <TemplateRadio className="gc-ps-adjust-radio" label={T('adjustTo', 'Adjust to:')} checked={scaling === 'adjust'} onSelect={() => update('draft.scaling', 'adjust')} />
        <TemplateRadio className="gc-ps-fit-radio" label={T('fitTo', 'Fit to:')} checked={scaling === 'fit'} onSelect={() => update('draft.scaling', 'fit')} />
      </CustomRadioGroup>
      <div className="gc-ps-scaling-fields">
        <div className="gc-ps-scale-row gc-ps-adjust-row">
          <PageSetupSpinner className="gc-ps-spin-adjust" ariaLabel={T('normalSize', '% normal size')} value={Number(draft.adjust ?? 100)} onChange={(v) => { update('draft.adjust', v); update('draft.scaling', 'adjust'); }} max={400} />
          <span className="gc-ps-spin-text">{T('normalSize', '% normal size')}</span>
        </div>
        <div className="gc-ps-scale-row gc-ps-fit-row">
          <PageSetupSpinner className="gc-ps-spin-wide" ariaLabel={T('pageWide', 'page wide')} value={Number(draft.fitWide ?? 1)} disabled={scaling !== 'fit'} onChange={(v) => { update('draft.fitWide', v); update('draft.scaling', 'fit'); }} max={9999} />
          <span className="gc-ps-spin-text">{T('pagesWideBy', 'page(s) wide by')}</span>
          <PageSetupSpinner className="gc-ps-spin-tall" ariaLabel={T('tall', 'tall')} value={Number(draft.fitTall ?? 1)} disabled={scaling !== 'fit'} onChange={(v) => { update('draft.fitTall', v); update('draft.scaling', 'fit'); }} max={9999} />
          <span className="gc-ps-spin-text">{T('tall', 'tall')}</span>
        </div>
      </div>
    </div>
    <Divider />
    <div className="gc-ps-row gc-ps-paper-row">
      <span className="gc-ps-label-text">{T('paperSize', 'Paper size:')}</span>
      <DialogCombo className="gc-page-size" ariaLabel={T('paperSize', 'Paper size:')} value={String(draft.paperName ?? 'Letter')} options={PAPER_ITEMS.map((item) => ({ text: item.text, value: item.text }))} onChange={(next) => update('draft.paperName', String(next))} />
    </div>
    <div className="gc-ps-row gc-ps-quality-row">
      <span className="gc-ps-label-text">{T('printQuality', 'Print quality:')}</span>
      <PageSetupSpinner className="gc-ps-spin-quality" ariaLabel={T('printQuality', 'Print quality:')} value={Number(draft.quality ?? 2)} onChange={(v) => update('draft.quality', v)} />
    </div>
    <div className="gc-ps-row gc-ps-first-row">
      <span className="gc-ps-label-text">{T('firstPageNumber', 'First page number:')}</span>
      <PageSetupSpinner className="gc-ps-spin-first" ariaLabel={T('firstPageNumber', 'First page number:')} value={Number(draft.firstPage ?? 1)} freeText={{ text: String(draft.firstPage ?? 'Auto'), onText: (t) => update('draft.firstPage', t) }} onChange={(v) => update('draft.firstPage', String(v))} />
    </div>
    <div className="gc-page-preview-row"><Button className="gc-page-preview" onClick={() => ctx.designer.print()}>{T('printPreview', 'Print Preview')}</Button></div>
  </div>;
};
