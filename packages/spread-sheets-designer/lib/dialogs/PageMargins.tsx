import React, { type FC } from 'react';
import { Button, theme } from 'antd';
import { TemplateCheckbox } from './TemplateCheckbox.tsx';
import { PageSetupSpinner } from './PageSetupSpinner.tsx';
import { psLabel } from './page-setup-labels.ts';
import type { DesignerApi as Designer, DialogData } from '../designer-api.ts';
import type { PageSetupDraft } from '../page-setup.ts';
import { T } from './t.ts';
import { at } from './at.ts';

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
  const margin = (key: keyof PageSetupDraft['margins']): number =>
    Number(draft.margins?.[key] ?? 0);
  const field = (
    key: keyof PageSetupDraft['margins'],
    label: string,
    left: number,
    top: number,
  ): React.ReactElement => (
    <React.Fragment key={key}>
      <span className="gc-margin-label gc-ps-abs" style={at(left, top)}>
        {psLabel(label)}
      </span>
      <div className="gc-ps-abs" style={at(left, top + 14, 55, 24)}>
        <PageSetupSpinner
          className="gc-ps-spin-margin"
          ariaLabel={psLabel(label)}
          step={0.25}
          value={margin(key)}
          onChange={(v) => update(`draft.margins.${key}`, v)}
        />
      </div>
    </React.Fragment>
  );
  return (
    <div className="gc-page-margins">
      {field('top', 'Top:', 240, 10)}
      {field('header', 'Header:', 340, 10)}
      {field('left', 'Left:', 140, 110)}
      {field('right', 'Right:', 340, 110)}
      {field('bottom', 'Bottom:', 240, 210)}
      {field('footer', 'Footer:', 340, 210)}
      {/* The size attributes follow the consumer theme; the style gives the reference's 93x128 at the default control height and scales with it. */}
      <svg
        className="gc-margin-preview gc-ps-abs"
        style={{
          ...at(220, 60),
          width: 'calc(var(--ant-control-height, 24px) * 3.875)',
          height: 'calc(var(--ant-control-height, 24px) * 5.333)',
        }}
        viewBox="0 0 92 127"
        width={token.controlHeight * 3}
        height={token.controlHeight * 4}
        aria-hidden="true"
      >
        <rect
          x="0.5"
          y="0.5"
          width="91"
          height="126"
          fill={token.colorBgContainer}
          stroke={token.colorText}
        />
        <rect
          x="6.5"
          y="17.5"
          width="80"
          height="92"
          fill="none"
          stroke={token.colorBorder}
        />
        <path
          d="M6.5 33.5h80M6.5 41.5h80M6.5 49.5h80M6.5 57.5h80M6.5 65.5h80M6.5 73.5h80M6.5 81.5h80M6.5 89.5h80M6.5 97.5h80M26.5 33.5v64M46.5 33.5v64M66.5 33.5v64"
          stroke={token.colorBorderSecondary}
        />
      </svg>
      <fieldset className="gc-label-line" style={at(8, 270, 526)}>
        <legend>{T('centerOnPage', 'Center on page')}</legend>
      </fieldset>
      <div className="gc-ps-abs" style={at(21, 294.7, 300, 20)}>
        <TemplateCheckbox
          className="gc-ps-check gc-ps-center-h gc-at-check-text-below"
          label={T('horizontally', 'Horizontally')}
          checked={!!draft.centerH}
          onChange={(v) => update('draft.centerH', v)}
        />
      </div>
      <div className="gc-ps-abs" style={at(21, 314.7, 300, 20)}>
        <TemplateCheckbox
          className="gc-ps-check gc-ps-center-v gc-at-check-text-below"
          label={T('vertically', 'Vertically')}
          checked={!!draft.centerV}
          onChange={(v) => update('draft.centerV', v)}
        />
      </div>
      <Button
        className="gc-page-preview gc-ps-abs"
        style={at(400, 362, 115, 26)}
        onClick={() => ctx.designer.print()}
      >
        {T('printPreview', 'Print Preview')}
      </Button>
    </div>
  );
};
