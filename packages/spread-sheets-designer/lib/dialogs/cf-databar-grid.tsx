import type { ReactElement } from 'react';
import { Checkbox } from 'antd';
import { T } from './t.ts';
import { uiKey } from '../resolve.ts';
import { CF_DATA_BAR_TYPES, hex6 } from './cf-rule-catalog.ts';
import { L } from './CfLabel.tsx';
import { Sel } from './CfSelect.tsx';
import { CfRangeInput } from './CfRangeInput.tsx';
import { CfColorPicker } from './CfColorPicker.tsx';

type Update = (path: string | undefined, value: unknown) => void;
const ROLES = [
  { role: 'min', title: 'Minimum', fallback: 5 },
  { role: 'max', title: 'Maximum', fallback: 7 },
] as const;

/** The data bar editor in the reference arrangement: "Show Bar Only", the Minimum / Maximum columns (type and
 * value) and the "Bar Appearance:" fill and colour. Geometry: `styles.css`, block "tranche 6". */
export function dataBarGrid(
  data: Record<string, unknown>,
  update: Update,
): ReactElement {
  const title = String(data.dialogTitle ?? 'New Formatting Rule');
  const text = (key: string): string => String(data[key] ?? '');
  return (
    <div className="gc-cf-bar gc-cf-databar">
      <Checkbox
        className="gc-template-checkbox gc-cf-bar-only"
        checked={!!data.showBarOnly}
        onChange={(event) => update('showBarOnly', event.target.checked)}
      >
        {T('showBarOnly', 'Show Bar Only')}
      </Checkbox>
      <L className="gc-dialog-label gc-cf-bar-row-label gc-cf-bar-row-type">
        {T('type2', 'Type:')}
      </L>
      <L className="gc-dialog-label gc-cf-bar-row-label gc-cf-bar-row-value">
        {T('value2', 'Value:')}
      </L>
      {ROLES.map(({ role, title: columnTitle, fallback }) => (
        <div key={role} className={`gc-cf-bar-col gc-cf-bar-col-${role}`}>
          <span className="gc-cf-bar-title">
            {T(
              role === 'min' ? 'scaleColumnMin' : 'scaleColumnMax',
              columnTitle,
            )}
          </span>
          <Sel
            className="gc-cf-bar-type"
            ariaLabel={T('type2', 'Type:')}
            value={String(Number(data[`${role}Type`] ?? fallback))}
            options={CF_DATA_BAR_TYPES[role].map((item) => ({
              text: T(item.key ?? uiKey(item.label), item.label) || item.label,
              value: String(item.value),
            }))}
            onChange={(next) => update(`${role}Type`, Number(next))}
          />
          <CfRangeInput
            className="gc-cf-bar-value"
            title={title}
            value={text(`${role}Value`)}
            onChange={(next) => update(`${role}Value`, next)}
          />
        </div>
      ))}
      <L className="gc-dialog-label gc-cf-bar-appearance">
        {T('barAppearance', 'Bar Appearance:')}
      </L>
      <L className="gc-dialog-label gc-cf-bar-fill-label">
        {T('fill', 'Fill')}
      </L>
      <Sel
        className="gc-cf-bar-fill"
        ariaLabel={T('fill', 'Fill')}
        value={data.barGradient ? 'gradient' : 'solid'}
        options={[
          { text: T('solidFill', 'Solid Fill'), value: 'solid' },
          { text: T('gradientFill', 'Gradient Fill'), value: 'gradient' },
        ]}
        onChange={(next) => update('barGradient', String(next) === 'gradient')}
      />
      <L className="gc-dialog-label gc-cf-bar-color-label">
        {T('colorNoColon', 'Color')}
      </L>
      <CfColorPicker
        aria-label={T('barColor', 'Bar color')}
        value={hex6(text('barColor'), '#638ec6')}
        onChange={(color) => update('barColor', color)}
      />
    </div>
  );
}
