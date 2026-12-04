import React, { type FC } from 'react';
import { Input, Checkbox } from 'antd';
import { T } from './t.ts';
import { uiKey } from '../resolve.ts';
import { CfColorPicker } from './CfColorPicker.tsx';
import type { Props } from './cf-dialog-props.ts';
import { CF_SCALE_TYPES, hex6, CF_VALUE_FORMATS, CF_ICON_SETS } from './cf-rule-catalog.ts';
import { L } from './CfLabel.tsx';
import { Sel } from './CfSelect.tsx';
import { FormatButton } from './CfFormatButton.tsx';
import { scaleGrid } from './cf-scale-grid.tsx';

export const CfValueRuleEditor: FC<Props> = ({ designer, data, update }) => {
  // The rule template stores a style record in its dynamic draft.
  const style = (data.style ?? undefined) as Record<string, unknown> | undefined;
  const valueFormat = String(data.valueFormat ?? 'Style');
  const num = (key: string, fallback: number): number => Number(data[key] ?? fallback);
  const text = (key: string): string => String(data[key] ?? '');
  const scaleDefaults = {
    min: { label: 'Min:', type: 1, color: '#ff0000' },
    max: { label: 'Max:', type: 2, color: '#008800' },
    mid: { label: 'Midpoint:', type: 3, color: '#ffff00' },
  };
  const scaleRow = (role: 'min' | 'mid' | 'max', showValue: boolean): React.ReactElement => (
    <div className="gc-cf-scale-row" key={role}>
      <L>{scaleDefaults[role].label}</L>
      <Sel ariaLabel={`${role} type`} value={String(data[`${role}Type`] ?? scaleDefaults[role].type)} options={CF_SCALE_TYPES.map((item) => ({ text: T(item.key ?? uiKey(item.label), item.label) || item.label, value: item.value }))} onChange={(next) => update(`${role}Type`, Number(next))} />
      {showValue && <Input size="small" className="gc-cf-scale-value" aria-label={`${role} value`} value={text(`${role}Value`)} onChange={(event) => update(`${role}Value`, event.target.value)} />}
      <CfColorPicker aria-label={`${role} color`} value={hex6(String(data[`${role}Color`]), scaleDefaults[role].color)} onChange={(color) => update(`${role}Color`, color)} />
    </div>
  );
  return (
          <div className="gc-cf-editor gc-cf-editor-values">
            <div className="gc-cf-line">
              <L>{T('formatStyle', 'Format style:')}</L>
              <Sel className="gc-cf-value-format" ariaLabel={T('formatStyle', 'Format style:')} value={valueFormat} options={CF_VALUE_FORMATS.map((label) => ({ text: T(uiKey(label), label), value: label }))} onChange={(next) => update('valueFormat', String(next))} />
            </div>
            {valueFormat === 'Style' && <FormatButton designer={designer} style={style} />}
            {valueFormat === 'Data Bar' && (
              <div className="gc-cf-bar">
                {scaleRow('min', false)}
                {scaleRow('max', false)}
                <div className="gc-cf-scale-row">
                  <L>{T('color2', 'Color:')}</L>
                  <CfColorPicker aria-label={T('barColor', 'Bar color')} value={hex6(text('barColor'), '#638ec6')} onChange={(color) => update('barColor', color)} />
                </div>
                <Checkbox className="gc-template-checkbox" checked={!!data.showBarOnly} onChange={(event) => update('showBarOnly', event.target.checked)}>Show Bar Only</Checkbox>
              </div>
            )}
            {(valueFormat === '2-Color Scale' || valueFormat === '3-Color Scale') && scaleGrid(valueFormat === '3-Color Scale' ? ['min', 'mid', 'max'] : ['min', 'max'], data, update)}
            {(valueFormat === 'Icon Sets' || valueFormat === 'Icon Set') && (
              <div className="gc-cf-iconset">
                <div className="gc-cf-line">
                  <L>{T('iconStyle', 'Icon Style:')}</L>
                  <Sel ariaLabel="Icon Style" value={String(num('iconSetType', 0))} options={CF_ICON_SETS.map((item) => ({ text: T(uiKey(item.label), item.label) || item.label, value: item.value }))} onChange={(next) => update('iconSetType', Number(next))} />
                </div>
                <Checkbox className="gc-template-checkbox" checked={!!data.showIconOnly} onChange={(event) => update('showIconOnly', event.target.checked)}>Show Icon Only</Checkbox>
              </div>
            )}
            {valueFormat === 'Sparkline' && (
              <div className="gc-cf-sparkline">
                <div className="gc-cf-line">
                  <L>{T('sparkline', 'Sparkline:')}</L>
                  <Sel ariaLabel="Sparkline" value={String(data.sparklineKind ?? 'Line')} options={['Line', 'Column', 'Win/Loss'].map((kind) => ({ text: kind, value: kind }))} onChange={(next) => update('sparklineKind', String(next))} />
                </div>
                <div className="gc-cf-line">
                  <L>{T('color2', 'Color:')}</L>
                  <CfColorPicker aria-label={T('sparklineColor', 'Sparkline color')} value={hex6(text('sparklineColor'), '#638ec6')} onChange={(color) => update('sparklineColor', color)} />
                </div>
              </div>
            )}
          </div>
  );
};
