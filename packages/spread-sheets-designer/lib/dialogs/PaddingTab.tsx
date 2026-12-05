import { useState, type FC } from 'react';
import { Button, Input as AntInput, theme } from 'antd';
import { resolveText } from '../resolve.ts';
import { DialogCombo } from './DialogCombo.tsx';
import { FormatInput as Input } from './FormatInput.tsx';
import { FormatSelect as Select } from './FormatSelect.tsx';
import { FormatSpinner as Spinner } from './FormatSpinner.tsx';
import { useFormatDialogContext } from './format-dialog-context.ts';
import { T } from './t.ts';
import { Label } from './FormatLabel.tsx';
import { FONT_LISTS, FONT_SIZES } from './font-tab-data.ts';
import { FORMAT_COLOR_PRESETS } from './FormatColorField.tsx';
import { PaddingPreview } from './PaddingPreview.tsx';
import { normalizeHex } from './normalize-format-hex.ts';
import { radioCell } from './radio-cell.ts';
import { at } from './at.ts';

/* Padding tab — official structure: Label group (text, alignment icons, font family/size with
 * B/I/color, visibility, margin) on the left, Padding group (four sides) and Preview on the right.
 * Text maps to Style.watermark, the rest to Style.labelOptions (official numeric enums), and the
 * Padding group to the cellPadding CSS shorthand "top right bottom left". */
const LABEL_ALIGNMENTS = [
  { text: '${res.dialogs.topLeft}', value: '0' },
  { text: '${res.dialogs.topCenter}', value: '1' },
  { text: '${res.dialogs.topRight}', value: '2' },
  { text: '${res.dialogs.bottomLeft}', value: '3' },
  { text: '${res.dialogs.bottomCenter}', value: '4' },
  { text: '${res.dialogs.bottomRight}', value: '5' },
];

export const PaddingTab: FC = () => {
  const { data, update, designer } = useFormatDialogContext();
  const { token } = theme.useToken();
  const [colorOpen, setColorOpen] = useState(false);
  const marginKeys = [
    'labelMarginTop',
    'labelMarginRight',
    'labelMarginBottom',
    'labelMarginLeft',
  ];
  const margin = marginKeys.map((key) => Number(data[key] ?? 0));
  const alignment = Number(data.labelAlignment ?? 0);
  const bold = !!data.labelBold,
    italic = !!data.labelItalic;
  const font = `${italic ? 'italic' : 'normal'} ${bold ? 'bold' : 'normal'} ${String(data.labelFontSize ?? '11')}pt ${String(data.labelFontFamily ?? 'Calibri')}`;
  return (
    <div className="gc-format-padding-layout">
      <fieldset className="gc-box-group" style={at(2, 0, 286, 383)}>
        <legend>{T('label', 'Label')}</legend>
      </fieldset>
      <Label text={T('text', 'Text')} style={at(8, 24)} />
      <Input
        className="gc-format-label-text"
        style={at(18, 43, 264, 24)}
        aria-label={T('text', 'Text')}
        value={data.labelText ?? ''}
        onChange={(v) => update('labelText', v)}
      />
      <Label text={T('alignment', 'Alignment')} style={at(8, 77)} />
      <div
        className="gc-format-label-alignment"
        style={at(28, 96, 98, 58)}
        role="radiogroup"
        aria-label={T('alignment', 'Alignment')}
      >
        {/* TASK 149 (ex/fc-padding-align-topleft-ok, official): clicking the ALREADY selected alignment radio is a no-op — the trial writes nothing (probed). */}
        {LABEL_ALIGNMENTS.map((item, index) => (
          <Button
            size="small"
            key={item.value}
            role="radio"
            type={alignment === Number(item.value) ? 'primary' : 'default'}
            aria-checked={alignment === Number(item.value)}
            aria-label={resolveText(item.text, designer?.resources)}
            title={resolveText(item.text, designer?.resources)}
            className={`gc-format-alignment-icon gc-format-alignment-${item.value}${alignment === Number(item.value) ? ' selected' : ''}`}
            {...radioCell(
              alignment === Number(item.value),
              LABEL_ALIGNMENTS.some(
                (entry) => alignment === Number(entry.value),
              ),
              index,
              () => update('labelAlignment', Number(item.value)),
            )}
            onClick={() => {
              if (alignment !== Number(item.value))
                update('labelAlignment', Number(item.value));
            }}
          >
            <i />
          </Button>
        ))}
      </div>
      <Label text={T('fonts', 'Fonts')} style={at(8, 164)} />
      {/* TASK 146 (format-cells tab "Padding"): the trial's Font Family is an editable combo
       * (combobox + named text field + caret button); reproduce that trio — the visible input
       * carries the value and the CustomSelect provides the dropdown list. */}
      <span
        className="gc-format-label-font-family-wrap"
        style={at(18, 193, 100, 24)}
      >
        <DialogCombo
          className="gc-format-label-font-family-combo"
          ariaLabel={T('fontFamily2', 'Font Family')}
          value={String(data.labelFontFamily ?? 'Calibri')}
          options={FONT_LISTS.map((name) => ({ text: name, value: name }))}
          onChange={(v) => update('labelFontFamily', String(v))}
        />
        <AntInput
          size="small"
          className="gc-format-label-font-family"
          aria-label={T('fontFamily2', 'Font Family')}
          value={String(data.labelFontFamily ?? 'Calibri')}
          onChange={(event) => update('labelFontFamily', event.target.value)}
        />
      </span>
      <DialogCombo
        className="gc-format-label-font-size"
        style={at(120, 193, 72, 24)}
        ariaLabel={T('fontSize2', 'Font Size')}
        value={String(data.labelFontSize ?? '11')}
        options={FONT_SIZES.map((size) => ({ text: size, value: size }))}
        onChange={(v) => update('labelFontSize', String(v))}
      />
      {/* TASK 146: the trial's Bold/Italic toggles are icon buttons (no DOM letters — the glyph
       * is rendered by CSS, so no extra innerText lines). */}
      <Button
        size="small"
        className={`gc-format-label-bold${bold ? ' selected' : ''}`}
        style={at(196, 193, 24, 24)}
        aria-label={T('bold', 'Bold')}
        aria-pressed={bold}
        type={bold ? 'primary' : 'default'}
        onClick={() => update('labelBold', !bold)}
      >
        B
      </Button>
      <Button
        size="small"
        className={`gc-format-label-italic${italic ? ' selected' : ''}`}
        style={at(224, 193, 24, 24)}
        aria-label={T('italic', 'Italic')}
        aria-pressed={italic}
        type={italic ? 'primary' : 'default'}
        onClick={() => update('labelItalic', !italic)}
      >
        I
      </Button>
      {/* TASK 146: the trial exposes Font Color as a single icon button (an "A" with the colour
       * underline, caption on the canvas) that opens a small colour grid — not a combobox. */}
      <span className="gc-format-label-color-wrap" style={at(250, 193, 24, 24)}>
        <Button
          size="small"
          className={`gc-format-label-color${colorOpen ? ' selected' : ''}`}
          aria-label={T('fontColor', 'Font Color')}
          style={{
            borderBottom: `${token.lineWidthBold}px solid ${normalizeHex(data.labelForeColor)}`,
          }}
          onClick={() => setColorOpen(!colorOpen)}
        >
          A
        </Button>
        {colorOpen && (
          <div
            className="gc-format-label-color-grid"
            style={{ zIndex: token.zIndexPopupBase }}
            role="listbox"
            aria-label={T('fontColor', 'Font Color')}
          >
            {FORMAT_COLOR_PRESETS.map((hex) => (
              <div
                key={hex}
                role="option"
                aria-selected={
                  normalizeHex(data.labelForeColor).toLowerCase() ===
                  hex.toLowerCase()
                }
                className="gc-format-color-swatch"
                style={{ background: hex }}
                title={hex}
                onClick={() => {
                  update('labelForeColor', hex);
                  setColorOpen(false);
                }}
              />
            ))}
          </div>
        )}
      </span>
      <Label text={T('visibility', 'Visibility')} style={at(8, 232)} />
      <Select
        className="gc-format-label-visibility"
        style={at(18, 256, 264, 24)}
        aria-label={T('visibility', 'Visibility')}
        value={Number(data.labelVisibility ?? 2)}
        onChange={(v) => update('labelVisibility', Number(v))}
        items={[
          { text: T('visible', 'Visible'), value: '0' },
          { text: T('hidden', 'Hidden'), value: '1' },
          { text: T('auto', 'Auto'), value: '2' },
        ]}
      />
      <Label text={T('margin', 'Margin')} style={at(8, 290)} />
      <Label text={T('top', 'Top')} style={at(18, 314)} />
      <Spinner
        className="gc-format-margin-top"
        style={at(68, 314, 70, 24)}
        value={margin[0]}
        onChange={(v) => update('labelMarginTop', v)}
        ariaLabel={T('top', 'Top')}
        min={0}
      />
      <Label text={T('right', 'Right')} style={at(148, 314)} />
      <Spinner
        className="gc-format-margin-right"
        style={at(208, 314, 70, 24)}
        value={margin[1]}
        onChange={(v) => update('labelMarginRight', v)}
        ariaLabel={T('right', 'Right')}
        min={0}
      />
      <Label text={T('left', 'Left')} style={at(18, 343)} />
      <Spinner
        className="gc-format-margin-left"
        style={at(68, 343, 70, 24)}
        value={margin[3]}
        onChange={(v) => update('labelMarginLeft', v)}
        ariaLabel={T('left', 'Left')}
        min={0}
      />
      <Label text={T('bottom', 'Bottom')} style={at(148, 343)} />
      <Spinner
        className="gc-format-margin-bottom"
        style={at(208, 343, 70, 24)}
        value={margin[2]}
        onChange={(v) => update('labelMarginBottom', v)}
        ariaLabel={T('bottom', 'Bottom')}
        min={0}
      />
      <div className="gc-format-padding-right">
        <fieldset className="gc-label-line" style={at(302, 0, 326)}>
          <legend>{T('padding', 'Padding')}</legend>
        </fieldset>
        <Label text={T('top', 'Top')} style={at(330, 30.7)} />
        <Spinner
          className="gc-format-padding-top"
          style={at(380, 30.7, 80, 24)}
          value={Number(data.paddingTop ?? 0)}
          onChange={(v) => update('paddingTop', v)}
          ariaLabel={T('top', 'Top')}
          min={0}
        />
        <Label text={T('right', 'Right')} style={at(470, 30.7)} />
        <Spinner
          className="gc-format-padding-right-input"
          style={at(520, 30.7, 80, 24)}
          value={Number(data.paddingRight ?? 0)}
          onChange={(v) => update('paddingRight', v)}
          ariaLabel={T('right', 'Right')}
          min={0}
        />
        <Label text={T('left', 'Left')} style={at(330, 64.7)} />
        <Spinner
          className="gc-format-padding-left"
          style={at(380, 64.7, 80, 24)}
          value={Number(data.paddingLeft ?? 0)}
          onChange={(v) => update('paddingLeft', v)}
          ariaLabel={T('left', 'Left')}
          min={0}
        />
        <Label text={T('bottom', 'Bottom')} style={at(470, 64.7)} />
        <Spinner
          className="gc-format-padding-bottom"
          style={at(520, 64.7, 80, 24)}
          value={Number(data.paddingBottom ?? 0)}
          onChange={(v) => update('paddingBottom', v)}
          ariaLabel={T('bottom', 'Bottom')}
          min={0}
        />
        <fieldset className="gc-box-group" style={at(302, 123.7, 326, 227)}>
          <legend>{T('preview2', 'Preview')}</legend>
        </fieldset>
        {/* TASK 146 (format-cells tab "Padding" ctrl textarea): trial list-editor slot. */}
        <textarea
          className="gc-format-hidden-editor"
          aria-hidden="true"
          tabIndex={-1}
          value=""
          readOnly
        />
        <div
          className="gc-format-padding-preview"
          style={at(329, 158.7, 270, 160)}
        >
          <PaddingPreview
            font={font}
            alignment={alignment}
            labelText={String(data.labelText ?? '')}
            visibility={Number(data.labelVisibility ?? 2)}
            color={String(data.labelForeColor ?? '#808080')}
          />
        </div>
      </div>
    </div>
  );
};
