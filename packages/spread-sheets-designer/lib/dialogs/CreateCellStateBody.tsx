import { Button, Flex, Input, theme } from 'antd';
import type { FC } from 'react';
import { useDialogSurfaceStyle } from './useDialogSurfaceStyle.ts';
import { DialogCombo } from './DialogCombo.tsx';
import { RangePickerTrigger } from './RangePickerTrigger.tsx';
import { CELL_STATE_TYPES } from './cell-state-model.ts';
import { cellStateSwatchCss } from './cell-state-swatch.ts';
import type { Props } from './cell-state-dialog-props.ts';
import { getResources, resolveText } from '../resolve.ts';
import { T } from './t.ts';
/** TASK 87: deferred dialog-label placeholder (resolved when the option renders). */

/** The Create Cell States body (opened by the manager's "Add Cell States"). */
export const CreateCellStateBody: FC<Props> = ({ designer, data, update }) => {
  const surface = useDialogSurfaceStyle();
  const { token } = theme.useToken();
  // The state template stores the Format Cells result as a dynamic style record.
  const style = (data.style ?? {}) as Record<string, unknown>;
  const keys = Object.keys(style);
  const styled = keys.some(
    (key) =>
      [
        'backColor',
        'foreColor',
        'font',
        'fontFamily',
        'fontWeight',
        'fontSize',
      ].includes(key) &&
      style[key] !== undefined &&
      style[key] !== '',
  );
  return (
    <Flex vertical gap="small" className="gc-create-cell-state" style={surface}>
      <Flex
        wrap
        align="center"
        gap="small"
        className="gc-create-cell-state-type"
      >
        <label className="gc-dialog-label">
          {T('selectACellStateType', 'Select a cell state type')}
        </label>
        <DialogCombo
          style={{ flex: `1 1 ${token.controlHeight * 6}px`, minWidth: 0 }}
          ariaLabel="Select a cell state type"
          value={String(data.state ?? 1)}
          options={CELL_STATE_TYPES.map((item) => ({
            text: resolveText(item.label, getResources()) || item.label,
            value: item.value,
          }))}
          onChange={(next) => update('state', Number(next))}
        />
      </Flex>
      <fieldset
        className="gc-create-cell-state-range"
        style={{
          margin: 0,
          minWidth: 0,
          border: `${token.lineWidth}px solid ${token.colorBorder}`,
          borderRadius: token.borderRadius,
          padding: token.paddingSM,
        }}
      >
        <legend>{T('chooseRange', 'Choose Range')}</legend>
        <Flex
          align="center"
          wrap
          gap="small"
          className="gc-create-cell-state-range-row"
        >
          <label className="gc-dialog-label" htmlFor="gc-cell-state-range">
            {T('range2', 'Range:')}
          </label>
          <Input
            size="small"
            id="gc-cell-state-range"
            style={{ flex: `1 1 ${token.controlHeight * 5}px`, minWidth: 0 }}
            aria-label={T('range2', 'Range:')}
            value={String(data.range ?? '')}
            onChange={(event) => update('range', event.target.value)}
          />
          <RangePickerTrigger
            aria-label={T('rangePicker', 'Range Picker')}
            onClick={() => designer.pickCellStateRange()}
          />
        </Flex>
      </fieldset>
      <fieldset
        className="gc-create-cell-state-style"
        style={{
          margin: 0,
          minWidth: 0,
          border: `${token.lineWidth}px solid ${token.colorBorder}`,
          borderRadius: token.borderRadius,
          padding: token.paddingSM,
        }}
      >
        <legend>{T('setStyle', 'Set style')}</legend>
        <Flex
          align="center"
          wrap
          gap="small"
          className="gc-create-cell-state-style-row"
        >
          <span className="gc-dialog-label">{T('preview', 'Preview:')}</span>
          <span
            className="gc-cell-states-swatch gc-create-cell-state-swatch"
            style={styled ? cellStateSwatchCss(style) : undefined}
          >
            {T('aaBbCcYyZz', 'AaBbCcYyZz')}
          </span>
          <Button size="small" onClick={() => designer.editCellStateStyle()}>
            {T('format', 'Format...')}
          </Button>
        </Flex>
      </fieldset>
    </Flex>
  );
};
