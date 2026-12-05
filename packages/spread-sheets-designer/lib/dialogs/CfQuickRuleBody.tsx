import type { DesignerApi as Designer } from '../designer-api.ts';
import React, { type FC } from 'react';
import { DialogCombo } from './DialogCombo.tsx';
import { theme, Space, Input, Flex, Typography } from 'antd';
import { useDialogSurfaceStyle } from './useDialogSurfaceStyle.ts';
import { T } from './t.ts';
import { RangePickerTrigger } from './RangePickerTrigger.tsx';
import {
  type QuickRuleKind,
  CF_QUICK_SPECS,
  CF_QUICK_STYLES,
  CF_DATE_OCCURRING_OPTIONS,
  CF_QUICK_CUSTOM_INDEX,
} from './cf-quick-specs.ts';
import { quickPreviewCss } from './cf-quick-preview-css.ts';

interface Props {
  designer: Designer;
  data: Record<string, unknown>;
  update: (path: string | undefined, value: unknown) => void;
}

interface LProps {
  children: React.ReactNode;
  className?: string;
}

const L: FC<LProps> = (props) => (
  <span className={props.className ?? 'gc-dialog-label'}>{props.children}</span>
);

interface SelProps {
  value: unknown;
  options: { text: string; value: unknown }[];
  onChange: (value: unknown) => void;
  ariaLabel: string;
}

const Sel: FC<SelProps> = (props) => (
  <DialogCombo
    className="gc-cf-quick-select"
    ariaLabel={props.ariaLabel}
    value={props.value}
    options={props.options}
    onChange={props.onChange}
  />
);

/** Body of a Conditional Format quick-rule dialog. */
export const CfQuickRuleBody: FC<Props> = ({ designer, data, update }) => {
  const { token } = theme.useToken();
  const surface = useDialogSurfaceStyle();
  // The template supplies a rule kind; keep the existing fallback for unrecognised strings.
  const kind = String(data.kind ?? 'greaterThan') as QuickRuleKind;
  const spec = CF_QUICK_SPECS[kind] ?? CF_QUICK_SPECS.greaterThan;
  const preset = Math.max(
    0,
    Math.min(CF_QUICK_STYLES.length - 1, Number(data.preset ?? 0)),
  );
  // The quick-rule template stores a style record in its dynamic draft.
  const style = (data.style ?? CF_QUICK_STYLES[preset].style) as
    Record<string, unknown> | undefined;
  const percent = kind === 'top10Percent' || kind === 'bottom10Percent';
  const field = (name: string): string => String(data[name] ?? '');
  /* TASK 146 (cf/highlightCellsRulesGreaterThan): the trial's value editor is a range-select
   * (input + a small dropdown button carrying the same accessible name).
   * TASK 149 (it enum, cf-greater control "input|Greater Than"): the accessible name follows the
   * dialog caption, which is a resource — `?lang=it` must translate it with the title. */
  const caption = T(spec.titleKey, spec.title);
  const valueInput = (name: string, label: string): React.ReactElement => (
    <Space.Compact className="gc-cf-quick-value-wrap">
      <Input
        size="small"
        className="gc-cf-quick-value"
        aria-label={label}
        value={field(name)}
        onChange={(event) => update(name, event.target.value)}
      />
      <RangePickerTrigger
        aria-label={label}
        tabIndex={-1}
        data-dialog-default-enter
      />
    </Space.Compact>
  );
  return (
    <Flex
      vertical
      gap="small"
      className={`gc-cf-quick gc-cf-quick-${kind}`}
      style={surface}
    >
      <Typography.Text strong className="gc-cf-quick-prompt">
        {T(spec.promptKey, spec.prompt)}
      </Typography.Text>
      <Flex align="center" wrap gap="small" className="gc-cf-quick-line">
        {(spec.editor === 'value' || spec.editor === 'text') &&
          valueInput('value1', caption)}
        {spec.editor === 'twoValues' && (
          <>
            {/* TASK 149 (ex/cf-between pair, official DOM probe): the trial names BOTH value inputs
             *  with the dialog caption ("Between"); the second one is only separated by the "and" text. */}
            {valueInput('value1', caption)}
            <L className="gc-cf-quick-and">{T('and2', 'and')}</L>
            {valueInput('value2', caption)}
          </>
        )}
        {spec.editor === 'rank' && (
          <>
            <Input
              size="small"
              type="number"
              min={1}
              className="gc-cf-quick-rank"
              aria-label={caption}
              value={field('rank') || '10'}
              onChange={(event) => update('rank', event.target.value)}
            />
            {percent && <L className="gc-cf-quick-percent">%</L>}
          </>
        )}
        {spec.editor === 'date' && (
          <Sel
            ariaLabel={T('dateOccurring2', 'date occurring')}
            value={String(Number(data.dateType ?? 1))}
            options={CF_DATE_OCCURRING_OPTIONS.map((item) => ({
              text: T(item.key, item.label),
              value: String(item.type),
            }))}
            onChange={(next) => update('dateType', Number(next))}
          />
        )}
        {spec.editor === 'duplicate' && (
          <Sel
            ariaLabel={T('duplicateOrUnique', 'duplicate or unique')}
            value={String(data.duplicateMode ?? 'duplicate')}
            options={[
              { text: T('duplicateWord', 'duplicate'), value: 'duplicate' },
              { text: T('uniqueWord', 'unique'), value: 'unique' },
            ]}
            onChange={(next) => update('duplicateMode', String(next))}
          />
        )}
        {spec.editor === 'average' && (
          <L className="gc-cf-quick-range">
            {T('forTheSelectedRange', 'for the selected range')}
          </L>
        )}
        {spec.editor !== 'average' && (
          <span
            className="gc-cf-quick-preview"
            style={quickPreviewCss(style, token)}
            aria-hidden="true"
          />
        )}
        <L className="gc-cf-quick-with">{T('withWord', 'with')}</L>
        {/* TASK 149 (enum/cf-greater, official): the trial's format-style combo carries NO accessible
         * name (the word "with" is plain prompt text next to it); our combo was naming itself "with". */}
        <Sel
          ariaLabel=""
          value={String(preset)}
          options={CF_QUICK_STYLES.map((item, index) => ({
            text: T(item.key, item.label),
            value: String(index),
          }))}
          onChange={(next) => {
            const index = Number(next);
            /* "Custom Format..." is not a preset: it stacks the Format Cells dialog on
             * top of this draft, like the trial does. */
            if (index === CF_QUICK_CUSTOM_INDEX) {
              designer.pickConditionalQuickRuleStyle();
              return;
            }
            update('preset', index);
          }}
        />
      </Flex>
    </Flex>
  );
};
