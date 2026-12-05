import type React from 'react';
import type { FC } from 'react';
import { Button, Divider } from 'antd';
import { TemplateRadio } from './TemplateRadio.tsx';
import { PageSetupSpinner } from './PageSetupSpinner.tsx';
import { CustomRadioGroup } from './custom-widgets.tsx';
import { DialogCombo } from './DialogCombo.tsx';
import type { DesignerApi as Designer, DialogData } from '../designer-api.ts';
import { PAPER_ITEMS, type PageSetupDraft } from '../page-setup.ts';
import { T } from './t.ts';
import { at } from './at.ts';

/** Page Setup: orientation, scaling, paper size, quality and first-page draft. */
export interface PageSetupPageProps {
  data: DialogData;
  ctx: { designer: Designer };
  update: (path: string | undefined, value: unknown) => void;
}

export const PageSetupPage: FC<PageSetupPageProps> = ({
  data,
  ctx,
  update,
}) => {
  // The Page Setup command supplies the page options in the dynamic draft.
  const draft = (data.draft ?? {}) as Partial<PageSetupDraft>;
  const scaling = String(draft.scaling ?? 'adjust');
  const spin = (
    className: string,
    box: [number, number, number],
    props: Parameters<typeof PageSetupSpinner>[0],
  ): React.ReactElement => (
    <div className="gc-ps-abs" style={at(box[0], box[1], box[2], 24)}>
      <PageSetupSpinner className={className} {...props} />
    </div>
  );
  const text = (
    value: string,
    left: number,
    top: number,
    className = 'gc-ps-spin-text',
  ): React.ReactElement => (
    <span className={`${className} gc-ps-abs`} style={at(left, top)}>
      {value}
    </span>
  );
  return (
    <div className="gc-page-setup-page">
      <fieldset className="gc-label-line" style={at(12, 10, 522)}>
        <legend>{T('orientation', 'Orientation')}</legend>
      </fieldset>
      <CustomRadioGroup className="gc-ps-orientation" name="gc-ps-orientation">
        <div className="gc-ps-abs" style={at(61, 41.7)}>
          <TemplateRadio
            label={T('portrait', 'Portrait')}
            checked={Number(draft.orientation) !== 2}
            onSelect={() => update('draft.orientation', 1)}
          />
        </div>
        <div className="gc-ps-abs" style={at(314, 41.7)}>
          <TemplateRadio
            label={T('landscape', 'Landscape')}
            checked={Number(draft.orientation) === 2}
            onSelect={() => update('draft.orientation', 2)}
          />
        </div>
      </CustomRadioGroup>
      <fieldset className="gc-label-line" style={at(12, 90.7, 522)}>
        <legend>{T('scaling', 'Scaling')}</legend>
      </fieldset>
      <CustomRadioGroup className="gc-ps-scaling-radios">
        <div className="gc-ps-abs" style={at(21, 120.4)}>
          <TemplateRadio
            className="gc-ps-adjust-radio"
            label={T('adjustTo', 'Adjust to:')}
            checked={scaling === 'adjust'}
            onSelect={() => update('draft.scaling', 'adjust')}
          />
        </div>
        <div className="gc-ps-abs" style={at(21, 150.4)}>
          <TemplateRadio
            className="gc-ps-fit-radio"
            label={T('fitTo', 'Fit to:')}
            checked={scaling === 'fit'}
            onSelect={() => update('draft.scaling', 'fit')}
          />
        </div>
      </CustomRadioGroup>
      {spin('gc-ps-spin-adjust', [101, 114.4, 70], {
        ariaLabel: T('normalSize', '% normal size'),
        value: Number(draft.adjust ?? 100),
        onChange: (v) => {
          update('draft.adjust', v);
          update('draft.scaling', 'adjust');
        },
        max: 400,
      })}
      {text(T('normalSize', '% normal size'), 177, 120.4)}
      {spin('gc-ps-spin-wide', [101, 148.4, 70], {
        ariaLabel: T('pageWide', 'page wide'),
        value: Number(draft.fitWide ?? 1),
        disabled: scaling !== 'fit',
        onChange: (v) => {
          update('draft.fitWide', v);
          update('draft.scaling', 'fit');
        },
        max: 9999,
      })}
      {text(T('pagesWideBy', 'page(s) wide by'), 177, 150.4)}
      {spin('gc-ps-spin-tall', [271.8, 148.4, 70], {
        ariaLabel: T('tall', 'tall'),
        value: Number(draft.fitTall ?? 1),
        disabled: scaling !== 'fit',
        onChange: (v) => {
          update('draft.fitTall', v);
          update('draft.scaling', 'fit');
        },
        max: 9999,
      })}
      {text(T('tall', 'tall'), 347.8, 150.4)}
      <Divider className="gc-ps-abs" style={at(10, 183.4, 524)} />
      {text(T('paperSize', 'Paper size:'), 10, 216.1, 'gc-ps-label-text')}
      <DialogCombo
        className="gc-page-size"
        style={at(110, 211.1, 420, 24)}
        ariaLabel={T('paperSize', 'Paper size:')}
        value={String(draft.paperName ?? 'Letter')}
        options={PAPER_ITEMS.map((item) => ({
          text: item.text,
          value: item.text,
        }))}
        onChange={(next) => update('draft.paperName', String(next))}
      />
      {text(T('printQuality', 'Print quality:'), 10, 255.1, 'gc-ps-label-text')}
      {spin('gc-ps-spin-quality', [110, 250.1, 420], {
        ariaLabel: T('printQuality', 'Print quality:'),
        value: Number(draft.quality ?? 2),
        onChange: (v) => update('draft.quality', v),
      })}
      {text(
        T('firstPageNumber', 'First page number:'),
        10,
        298.1,
        'gc-ps-label-text',
      )}
      {spin('gc-ps-spin-first', [140, 292.1, 80], {
        ariaLabel: T('firstPageNumber', 'First page number:'),
        value: Number(draft.firstPage ?? 1),
        freeText: {
          text: String(draft.firstPage ?? 'Auto'),
          onText: (t) => update('draft.firstPage', t),
        },
        onChange: (v) => update('draft.firstPage', String(v)),
      })}
      <Button
        className="gc-page-preview gc-ps-abs"
        style={at(400, 356, 115, 26)}
        onClick={() => ctx.designer.print()}
      >
        {T('printPreview', 'Print Preview')}
      </Button>
    </div>
  );
};
