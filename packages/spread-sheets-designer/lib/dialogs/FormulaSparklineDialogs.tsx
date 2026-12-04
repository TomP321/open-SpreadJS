/* TASK 93 item 3: the per-type "Create Sparklines" dialogs the trial shows for
 * the formula sparklines whose gallery item is not the generic dialog
 * (HBar/VBar/Month/Year/Bullet/GaugeKPI/Progress/RangeBlock/Variance/Lollipop/
 * Image). Field list, order and defaults come from `sparkline-dialog-specs.ts`
 * (measured black-box); OK builds `=FUNCTION(arg,…)` from the raw tokens and
 * writes it into the single-cell Location Range (blank location = the active
 * cell, like the trial). Everything goes through the shared dialog host, so a
 * language package can restyle it through the registered template name. */
import React, { type FC } from 'react';
import { Flex, Input } from 'antd';
import type { DesignerApi as Designer } from '../designer-api.ts';
import type { DialogData } from '../designer-api.ts';
import { SPARK_DIALOG_SPECS } from '../sparkline-dialog-specs.ts';
import { SparklineFieldRow } from './SparklineFieldRow.tsx';
import { RangePickButton } from './RangePickButton.tsx';

interface FormulaSparklineBodyProps { designer: Designer; data: DialogData; update: (path: string | undefined, value: unknown) => void }

export const FormulaSparklineBody: FC<FormulaSparklineBodyProps> = ({ designer, data, update }) => {
  const fn = String(data.sparklineFunction ?? '');
  const spec = SPARK_DIALOG_SPECS[fn];
  const hostRef = React.useRef<HTMLDivElement | null>(null);
  React.useEffect(() => {
    // Trial-measured dialog size per function.
    const size = SPARK_DIALOG_SIZES[fn];
    const host = hostRef.current?.closest('.gc-designer-dialog') as HTMLElement | null;
    if (host && size) { host.style.width = `${size[0]}px`; host.style.height = `${size[1]}px`; host.style.minHeight = `${size[1]}px`; }
  }, [fn]);
  if (!spec) return <div className="gc-formula-sparkline-dialog">—</div>;
  // The template data bag supplies the raw formula tokens keyed by field.
  const values = (data.fields ?? {}) as Record<string, string>;
  return (
    <div ref={hostRef} className="gc-formula-sparkline-dialog">
      {spec.fields.map((field) => <SparklineFieldRow key={field.key} field={field} value={values[field.key] ?? field.def} designer={designer} update={update} />)}
      <div className="gc-formula-sparkline-row">
        <label className="gc-dialog-label gc-formula-sparkline-label" htmlFor="gc-spark-location">Location Range:</label>
        <Flex align="center" className="gc-sparkline-field-editor">
          <Input size="small" id="gc-spark-location" className="gc-dialog-input gc-template-input gc-formula-sparkline-input range-input" type="text"
            value={String(data.locationRange ?? '')} onChange={(event) => update('locationRange', event.target.value)} aria-label="Location Range" />
          <RangePickButton component={{ bindingPath: 'locationRange' }} designer={designer} update={update} />
        </Flex>
      </div>
    </div>
  );
};

/** Dialog sizes measured on the trial per function (width x height). */
export const SPARK_DIALOG_SIZES: Record<string, [number, number]> = {
  HBARSPARKLINE: [298, 167], VBARSPARKLINE: [298, 167],
  MONTHSPARKLINE: [508, 251], YEARSPARKLINE: [508, 251],
  BULLETSPARKLINE: [488, 267], GAUGEKPISPARKLINE: [578, 380],
  PROGRESSSPARKLINE: [498, 200], RANGEBLOCKSPARKLINE: [328, 233],
  VARISPARKLINE: [508, 237], LOLLIPOPVARISPARKLINE: [508, 277],
  IMAGE: [548, 296],
};

/** Composes the formula for an OK'd custom dialog (raw tokens verbatim). */
export function formulaSparklineText(fn: string, data: DialogData): string {
  const spec = SPARK_DIALOG_SPECS[fn];
  if (!spec) return '';
  const values = (data.fields ?? {}) as Record<string, string>;
  return `=${fn}(${spec.args(values).join(',')})`;
}
