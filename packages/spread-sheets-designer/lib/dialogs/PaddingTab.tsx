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

/* Padding tab — official structure: Label group (text, alignment icons, font family/size with
 * B/I/color, visibility, margin) on the left, Padding group (four sides) and Preview on the right.
 * Text maps to Style.watermark, the rest to Style.labelOptions (official numeric enums), and the
 * Padding group to the cellPadding CSS shorthand "top right bottom left". */
const LABEL_ALIGNMENTS = [
  { text: '${res.dialogs.topLeft}', value: '0' }, { text: '${res.dialogs.topCenter}', value: '1' }, { text: '${res.dialogs.topRight}', value: '2' },
  { text: '${res.dialogs.bottomLeft}', value: '3' }, { text: '${res.dialogs.bottomCenter}', value: '4' }, { text: '${res.dialogs.bottomRight}', value: '5' },
];

export const PaddingTab: FC = () => {
  const { data, update, designer } = useFormatDialogContext();
  const { token } = theme.useToken();
  const [colorOpen, setColorOpen] = useState(false);
  const marginKeys = ['labelMarginTop', 'labelMarginRight', 'labelMarginBottom', 'labelMarginLeft'] as const;
  const margin = marginKeys.map((key) => Number(data[key] ?? 0));
  const alignment = Number(data.labelAlignment ?? 0);
  const bold = !!data.labelBold, italic = !!data.labelItalic;
  const font = `${italic ? 'italic' : 'normal'} ${bold ? 'bold' : 'normal'} ${String(data.labelFontSize ?? '11')}pt ${String(data.labelFontFamily ?? 'Calibri')}`;
  return (
    <div className="gc-format-padding-layout">
      <fieldset className="gc-format-label-group"><legend>{T('label', 'Label')}</legend>
        <Label text={T('text', 'Text')} /><Input className="gc-format-label-text" aria-label={T('text', 'Text')} value={data.labelText ?? ''} onChange={(v) => update('labelText', v)} />
        <Label text={T('alignment', 'Alignment')} />
        <div className="gc-format-label-alignment" role="radiogroup" aria-label={T('alignment', 'Alignment')}>
          {/* TASK 149 (ex/fc-padding-align-topleft-ok, official): clicking the ALREADY selected alignment radio is a no-op — the trial writes nothing (probed). */}
          {LABEL_ALIGNMENTS.map((item, index) => <Button size="small" key={item.value} role="radio" type={alignment === Number(item.value) ? "primary" : "default"} aria-checked={alignment === Number(item.value)} aria-label={resolveText(item.text, designer?.resources)} title={resolveText(item.text, designer?.resources)} className={`gc-format-alignment-icon gc-format-alignment-${item.value}${alignment === Number(item.value) ? ' selected' : ''}`} {...radioCell(alignment === Number(item.value), LABEL_ALIGNMENTS.some((entry) => alignment === Number(entry.value)), index, () => update('labelAlignment', Number(item.value)))} onClick={() => { if (alignment !== Number(item.value)) update('labelAlignment', Number(item.value)); }}><i /></Button>)}
        </div>
        <Label text={T('fonts', 'Fonts')} />
        <div className="gc-format-label-fonts">
          {/* TASK 146 (format-cells tab "Padding"): the trial's Font Family is an editable combo
           * (combobox + named text field + caret button); reproduce that trio — the visible input
           * carries the value and the CustomSelect provides the dropdown list. */}
          <span className="gc-format-label-font-family-wrap">
            <DialogCombo className="gc-format-label-font-family-combo" ariaLabel={T('fontFamily2', 'Font Family')} value={String(data.labelFontFamily ?? 'Calibri')} options={FONT_LISTS.map((name) => ({ text: name, value: name }))} onChange={(v) => update('labelFontFamily', String(v))} />
            <AntInput size="small" className="gc-format-label-font-family" aria-label={T('fontFamily2', 'Font Family')} value={String(data.labelFontFamily ?? 'Calibri')} onChange={(event) => update('labelFontFamily', event.target.value)} />
          </span>
          <DialogCombo className="gc-format-label-font-size" ariaLabel={T('fontSize2', 'Font Size')} value={String(data.labelFontSize ?? '11')} options={FONT_SIZES.map((size) => ({ text: size, value: size }))} onChange={(v) => update('labelFontSize', String(v))} />
          {/* TASK 146: the trial's Bold/Italic toggles are icon buttons (no DOM letters — the glyph
           * is rendered by CSS, so no extra innerText lines). */}
          <Button size="small" className={`gc-format-label-bold${bold ? ' selected' : ''}`} aria-label={T('bold', 'Bold')} aria-pressed={bold} type={bold ? "primary" : "default"} onClick={() => update('labelBold', !bold)}>B</Button>
          <Button size="small" className={`gc-format-label-italic${italic ? ' selected' : ''}`} aria-label={T('italic', 'Italic')} aria-pressed={italic} type={italic ? "primary" : "default"} onClick={() => update('labelItalic', !italic)}>I</Button>
          {/* TASK 146: the trial exposes Font Color as a single icon button (an "A" with the colour
           * underline, caption on the canvas) that opens a small colour grid — not a combobox. */}
          <span className="gc-format-label-color-wrap">
            <Button size="small" className={`gc-format-label-color${colorOpen ? ' selected' : ''}`} aria-label={T('fontColor', 'Font Color')} style={{ borderBottom: `${token.lineWidthBold}px solid ${normalizeHex(data.labelForeColor)}` }} onClick={() => setColorOpen(!colorOpen)}>A</Button>
            {colorOpen && (
              <div className="gc-format-label-color-grid" style={{ zIndex: token.zIndexPopupBase }} role="listbox" aria-label={T('fontColor', 'Font Color')}>
                {FORMAT_COLOR_PRESETS.map((hex) => <div key={hex} role="option" aria-selected={normalizeHex(data.labelForeColor).toLowerCase() === hex.toLowerCase()} className="gc-format-color-swatch" style={{ background: hex }} title={hex} onClick={() => { update('labelForeColor', hex); setColorOpen(false); }} />)}
              </div>
            )}
          </span>
        </div>
        <Label text={T('visibility', 'Visibility')} />
        <Select className="gc-format-label-visibility" aria-label={T('visibility', 'Visibility')} value={Number(data.labelVisibility ?? 2)} onChange={(v) => update('labelVisibility', Number(v))} items={[{ text: T('visible', 'Visible'), value: '0' }, { text: T('hidden', 'Hidden'), value: '1' }, { text: T('auto', 'Auto'), value: '2' }]} />
        <Label text={T('margin', 'Margin')} />
        <div className="gc-format-label-margin">
          <Label text={T('top', 'Top')} /><Spinner className="gc-format-margin-top" value={margin[0]} onChange={(v) => update('labelMarginTop', v)} ariaLabel={T('top', 'Top')} min={0} />
          <Label text={T('right', 'Right')} /><Spinner className="gc-format-margin-right" value={margin[1]} onChange={(v) => update('labelMarginRight', v)} ariaLabel={T('right', 'Right')} min={0} />
          <Label text={T('left', 'Left')} /><Spinner className="gc-format-margin-left" value={margin[3]} onChange={(v) => update('labelMarginLeft', v)} ariaLabel={T('left', 'Left')} min={0} />
          <Label text={T('bottom', 'Bottom')} /><Spinner className="gc-format-margin-bottom" value={margin[2]} onChange={(v) => update('labelMarginBottom', v)} ariaLabel={T('bottom', 'Bottom')} min={0} />
        </div>
      </fieldset>
      <div className="gc-format-padding-right">
        <fieldset className="gc-format-padding-group"><legend>{T('padding', 'Padding')}</legend>
          <Label text={T('top', 'Top')} /><Spinner className="gc-format-padding-top" value={Number(data.paddingTop ?? 0)} onChange={(v) => update('paddingTop', v)} ariaLabel={T('top', 'Top')} min={0} />
          <Label text={T('right', 'Right')} /><Spinner className="gc-format-padding-right-input" value={Number(data.paddingRight ?? 0)} onChange={(v) => update('paddingRight', v)} ariaLabel={T('right', 'Right')} min={0} />
          <Label text={T('left', 'Left')} /><Spinner className="gc-format-padding-left" value={Number(data.paddingLeft ?? 0)} onChange={(v) => update('paddingLeft', v)} ariaLabel={T('left', 'Left')} min={0} />
          <Label text={T('bottom', 'Bottom')} /><Spinner className="gc-format-padding-bottom" value={Number(data.paddingBottom ?? 0)} onChange={(v) => update('paddingBottom', v)} ariaLabel={T('bottom', 'Bottom')} min={0} />
        </fieldset>
        {/* TASK 146 (format-cells tab "Padding" ctrl textarea): trial list-editor slot. */}
        <textarea className="gc-format-hidden-editor" aria-hidden="true" tabIndex={-1} value="" readOnly />
        <Label text={T('preview2', 'Preview')} />
        <div className="gc-format-padding-preview">
          <PaddingPreview font={font} alignment={alignment} labelText={String(data.labelText ?? '')} visibility={Number(data.labelVisibility ?? 2)} color={String(data.labelForeColor ?? '#808080')} />
        </div>
      </div>
    </div>
  );
};
