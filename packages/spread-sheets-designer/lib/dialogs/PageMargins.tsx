import React, { type FC } from 'react';
import { Button, Typography, theme } from 'antd';
import { TemplateCheckbox } from './TemplateCheckbox.tsx';
import { PageSetupSpinner } from './PageSetupSpinner.tsx';
import { psLabel } from './page-setup-labels.ts';
import type { DesignerApi as Designer, DialogData } from '../designer-api.ts';
import type { PageSetupDraft } from '../page-setup.ts';
import { T } from './t.ts';

/** Margins tab: six quarter-step margin fields, page preview and centering options. */
export interface PageMarginsProps {
  data: DialogData;
  ctx: { designer: Designer };
  update: (path: string | undefined, value: unknown) => void;
}

export const PageMargins: FC<PageMarginsProps> = ({ data, ctx, update }) => {
  // The Page Setup command supplies the margins and centering flags in the dynamic draft.
  const draft = (data.draft ?? {}) as Partial<PageSetupDraft>;
  const { token } = theme.useToken();
  const margin = (key: keyof PageSetupDraft['margins']): number => Number(draft.margins?.[key] ?? 0);
  const field = (key: keyof PageSetupDraft['margins'], label: string): React.ReactElement => (
    <div className="gc-margin-field" key={key}><span className="gc-margin-label">{psLabel(label)}</span>
      <PageSetupSpinner className="gc-ps-spin-margin" ariaLabel={psLabel(label)} step={0.25} value={margin(key)} onChange={(v) => update(`draft.margins.${key}`, v)} />
    </div>
  );
  return <div className="gc-page-margins">
    <div className="gc-ps-margins-fields">
      {field('top', 'Top:')}
      {field('header', 'Header:')}
      {field('left', 'Left:')}
      {field('right', 'Right:')}
      {field('bottom', 'Bottom:')}
      {field('footer', 'Footer:')}
    </div>
    <svg className="gc-margin-preview" viewBox="0 0 92 127" width={token.controlHeight * 3} height={token.controlHeight * 4} aria-hidden="true">
      <rect x="0.5" y="0.5" width="91" height="126" fill={token.colorBgContainer} stroke={token.colorText} />
      <rect x="6.5" y="17.5" width="80" height="92" fill="none" stroke={token.colorBorder} />
      <path d="M6.5 33.5h80M6.5 41.5h80M6.5 49.5h80M6.5 57.5h80M6.5 65.5h80M6.5 73.5h80M6.5 81.5h80M6.5 89.5h80M6.5 97.5h80M26.5 33.5v64M46.5 33.5v64M66.5 33.5v64" stroke={token.colorBorderSecondary} />
    </svg>
    <Typography.Text strong>{T('centerOnPage', 'Center on page')}</Typography.Text>
    <TemplateCheckbox className="gc-ps-check gc-ps-center-h" label={T('horizontally', 'Horizontally')} checked={!!draft.centerH} onChange={(v) => update('draft.centerH', v)} />
    <TemplateCheckbox className="gc-ps-check gc-ps-center-v" label={T('vertically', 'Vertically')} checked={!!draft.centerV} onChange={(v) => update('draft.centerV', v)} />
    <div className="gc-page-preview-row"><Button className="gc-page-preview" onClick={() => ctx.designer.print()}>{T('printPreview', 'Print Preview')}</Button></div>
  </div>;
};
