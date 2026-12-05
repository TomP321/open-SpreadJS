/* TASK 93 item 3: the per-type "Create Sparklines" dialogs the trial shows for
 * the formula sparklines whose gallery item is not the generic dialog
 * (HBar/VBar/Month/Year/Bullet/GaugeKPI/Progress/RangeBlock/Variance/Lollipop/
 * Image). Field list, order and defaults come from `sparkline-dialog-specs.ts`
 * (measured black-box); OK builds `=FUNCTION(arg,…)` from the raw tokens and
 * writes it into the single-cell Location Range (blank location = the active
 * cell, like the trial). Everything goes through the shared dialog host, so a
 * language package can restyle it through the registered template name. */
import type { FC } from 'react';
import { Flex, Input, theme } from 'antd';
import type { DesignerApi as Designer } from '../designer-api.ts';
import type { DialogData } from '../designer-api.ts';
import { SPARK_DIALOG_SPECS } from '../sparkline-dialog-specs.ts';
import { SparklineFieldRow } from './SparklineFieldRow.tsx';
import { RangePickButton } from './RangePickButton.tsx';

interface FormulaSparklineBodyProps {
  designer: Designer;
  data: DialogData;
  update: (path: string | undefined, value: unknown) => void;
}

export const FormulaSparklineBody: FC<FormulaSparklineBodyProps> = ({
  designer,
  data,
  update,
}) => {
  const fn = String(data.sparklineFunction ?? '');
  const spec = SPARK_DIALOG_SPECS[fn];
  const { token } = theme.useToken();
  if (!spec) return <div className="gc-formula-sparkline-dialog">—</div>;
  // The template data bag supplies the raw formula tokens keyed by field.
  const values = (data.fields ?? {}) as Record<string, string>;
  return (
    <Flex
      vertical
      gap="small"
      className="gc-formula-sparkline-dialog"
      style={{ minWidth: 0 }}
    >
      {spec.fields.map((field) => (
        <SparklineFieldRow
          key={field.key}
          field={field}
          value={values[field.key] ?? field.def}
          designer={designer}
          update={update}
        />
      ))}
      <Flex
        wrap
        align="center"
        gap="small"
        className="gc-formula-sparkline-row"
      >
        <label
          className="gc-dialog-label gc-formula-sparkline-label"
          htmlFor="gc-spark-location"
          style={{
            flex: `0 1 ${token.controlHeight * 4}px`,
            overflowWrap: 'anywhere',
          }}
        >
          Location Range:
        </label>
        <Flex
          align="center"
          gap="small"
          className="gc-sparkline-field-editor"
          style={{ flex: `1 1 ${token.controlHeight * 6}px`, minWidth: 0 }}
        >
          <Input
            size="small"
            id="gc-spark-location"
            className="gc-dialog-input gc-template-input gc-formula-sparkline-input range-input"
            type="text"
            value={String(data.locationRange ?? '')}
            onChange={(event) => update('locationRange', event.target.value)}
            aria-label="Location Range"
          />
          <RangePickButton
            component={{ bindingPath: 'locationRange' }}
            designer={designer}
            update={update}
          />
        </Flex>
      </Flex>
    </Flex>
  );
};

/** Composes the formula for an OK'd custom dialog (raw tokens verbatim). */
export function formulaSparklineText(fn: string, data: DialogData): string {
  const spec = SPARK_DIALOG_SPECS[fn];
  if (!spec) return '';
  // The template stores formula arguments as raw string tokens keyed by field.
  const values = (data.fields ?? {}) as Record<string, string>;
  return `=${fn}(${spec.args(values).join(',')})`;
}
