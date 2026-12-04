import React from 'react';
import { T } from './t.ts';
import { Typography, Flex } from 'antd';
import { uiKey } from '../resolve.ts';
import { CF_SCALE_TYPES, SCALE_COLORS } from './cf-rule-catalog.ts';
import { L } from './CfLabel.tsx';
import { Sel } from './CfSelect.tsx';
import { CfRangeInput } from './CfRangeInput.tsx';

/** TASK 68: the trial's scale editor grid: Minimum/(Midpoint)/Maximum columns
 *  with Type/Value/Color rows and a full-width gradient Preview bar. */
export function scaleGrid(columns: ('min' | 'mid' | 'max')[], data: Record<string, unknown>, update: (path: string | undefined, value: unknown) => void): React.ReactElement {
  const titles = { min: T('scaleColumnMin', 'Minimum'), mid: T('scaleColumnMid', 'Midpoint'), max: T('scaleColumnMax', 'Maximum') };
  const defaults = { min: '#F00', mid: '#FF0', max: '#080' };
  const defaultTypes = { min: 1, max: 2, mid: 4 };
  const type = (role: 'min' | 'mid' | 'max'): number => Number(data[`${role}Type`] ?? defaultTypes[role]);
  const typeLabel = (role: 'min' | 'mid' | 'max'): string => CF_SCALE_TYPES.find((item) => item.value === type(role))?.label ?? 'Lowest Value';
  const colors = columns.map((role) => (/^#([0-9a-f]{6})$/i.test(String(data[`${role}Color`])) ? String(data[`${role}Color`]) : defaults[role]));
  const title = String(data.dialogTitle ?? 'New Formatting Rule');
  return <div className="gc-cf-scale-editor">
    {columns.map((role) => (
      <div key={role} className="gc-cf-scale-col">
        <Typography.Text strong className="gc-cf-scale-title">{titles[role]}</Typography.Text>
        <L>{T('type2', 'Type')}</L>
        {/* TASK 152 round 6: the trial's COLOR combo carries the SAME accessible name "Type:" as
          * the type combo above it (battery keys combobox:Type:,Type:#2,#3,#4) — and the `type2`
          * resource already includes the colon (aria was "Type::"). */}
        <Sel className="gc-cf-scale-select" ariaLabel={T('type2', 'Type')} value={String(type(role))} options={CF_SCALE_TYPES.map((item) => ({ text: T(uiKey(item.label), item.label) || item.label, value: item.value }))} onChange={(next) => update(`${role}Type`, Number(next))} />
        <L>{T('value2', 'Value')}</L>
        <CfRangeInput title={title} value={String(data[`${role}Value`] ?? '') || `(${typeLabel(role)})`} onChange={(next) => update(`${role}Value`, next)} />
        <L>{T('color2', 'Color')}</L>
        <Sel className="gc-cf-scale-select gc-cf-scale-color-combo" ariaLabel={T('type2', 'Type')} value={/^#([0-9a-f]{6})$/i.test(String(data[`${role}Color`])) ? String(data[`${role}Color`]) : defaults[role]}
          swatch={{ background: /^#([0-9a-f]{6})$/i.test(String(data[`${role}Color`])) ? String(data[`${role}Color`]) : defaults[role] }}
          options={SCALE_COLORS.map((color) => ({ text: color, value: color }))} onChange={(next) => update(`${role}Color`, String(next))} />
      </div>
    ))}
    <Flex vertical gap="small" className="gc-cf-scale-preview-row">
      <Typography.Text>{T('scalePreview', 'Preview')}</Typography.Text>
      <span className="gc-cf-scale-preview" style={{ background: `linear-gradient(90deg, ${colors.join(', ')})` }} />
    </Flex>
  </div>;
}
