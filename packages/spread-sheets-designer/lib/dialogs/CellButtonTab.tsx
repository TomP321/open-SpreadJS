import React, { useState, type FC } from 'react';
import { Button, theme } from 'antd';
import { FormatInput as Input } from './FormatInput.tsx';
import { FormatSelect as Select } from './FormatSelect.tsx';
import { FormatCheck as Check } from './FormatCheck.tsx';
import { FormatSpinner as Spinner } from './FormatSpinner.tsx';
import { FormatOptionList } from './FormatOptionList.tsx';
import { useFormatDialogContext } from './format-dialog-context.ts';
import { T } from './t.ts';
import { Label } from './FormatLabel.tsx';
import { IMAGE_TYPES, BUTTON_COMMANDS, BUTTON_DEFAULTS } from './cell-button-data.ts';
import { Field } from './FormatField.tsx';
import { ColorField } from './FormatColorField.tsx';

export const CellButtonTab: FC = () => {
  const { data, designer, update } = useFormatDialogContext();
  const { token } = theme.useToken();
  // The cell-button template supplies an array of style records via dynamic DialogData keys.
  const buttons = (data.cellButtons ?? []) as Record<string, unknown>[];
  const [selected, setSelected] = useState(0);
  const index = Math.min(selected, Math.max(0, buttons.length - 1));
  const raw = buttons[index];
  /* TASK 146 (format-cells tab "Cell Button"): the trial keeps the full editor in the DOM at all
   * times but clips it — the VISIBLE panel is empty until a button exists
   * (.probe/t146/shots/formatCells-CellButton-official.png); edits on the empty draft create the
   * first button when `Add` is pressed. */
  // Draft edits store a style record in DialogData until Add is pressed.
  const draft = (data.cellButtonDraft ?? undefined) as Record<string, unknown> | undefined;
  const EMPTY_EDITOR_DEFAULTS = { enabled: false, useButtonStyle: false, position: '', width: 0, caption: '', buttonBackColor: '', hoverBackColor: '', imageType: 5, visibility: 0, command: 'none', imageSrc: '', captionAlign: 1, imageWidth: 0, imageHeight: 0 };
  const button: Record<string, unknown> | undefined = raw
    ? { ...BUTTON_DEFAULTS, ...raw, imageWidth: (raw.imageSize as Record<string, unknown> | undefined /* Nested image-size record from the cell style. */)?.width ?? BUTTON_DEFAULTS.imageWidth, imageHeight: (raw.imageSize as Record<string, unknown> | undefined /* Nested image-size record from the cell style. */)?.height ?? BUTTON_DEFAULTS.imageHeight }
    : { ...EMPTY_EDITOR_DEFAULTS, ...draft };
  const edit = (key: string, value: unknown): void => {
    if (!raw) { update('cellButtonDraft', { ...(draft ?? {}), [key]: value }); return; }
    const next = buttons.map((item, i) => {
      if (i !== index) return item;
      // TASK 149 (ex/fc-cellbutton add-*): editing marks the button so the commit writes the trial's
      // edited shape (changed fields + hover #d3d3d3) instead of the untouched default record.
      const merged: Record<string, unknown> = { ...BUTTON_DEFAULTS, ...item, [key]: value, __touched: true };
      if (key === 'imageWidth' || key === 'imageHeight') {
        merged.imageSize = { width: key === 'imageWidth' ? Number(value) : Number(merged.imageWidth), height: key === 'imageHeight' ? Number(value) : Number(merged.imageHeight) };
        delete merged.imageWidth; delete merged.imageHeight;
      }
      return merged;
    });
    update('cellButtons', next);
  };
  const move = (offset: number): void => {
    const target = index + offset;
    if (target < 0 || target >= buttons.length) return;
    const next = [...buttons]; [next[index], next[target]] = [next[target], next[index]];
    update('cellButtons', next); setSelected(target);
  };
  const commands = BUTTON_COMMANDS;
  const fileInput = React.useRef<HTMLInputElement>(null);
  return (
    <div className="gc-format-buttons-layout">
      <div className="gc-format-buttons-toolbar">
        <Button size="small" tabIndex={0} data-dialog-default-enter className="gc-format-button-add" onClick={() => { update('cellButtons', [...buttons, { ...BUTTON_DEFAULTS, ...(data.cellButtonDraft ?? {}) }]); update('cellButtonDraft', undefined); setSelected(buttons.length); }}>{T('add', 'Add')}</Button>
        {/* TASK 146 (format-cells tab "Cell Button" disabled Delete/Move): the trial keeps these
         * toolbar buttons plain enabled <button>s (dimming is styling only); the click is a no-op without a button. */}
        <Button size="small" className={`gc-format-button-delete${button ? '' : ' disable'}`} onClick={() => { if (!raw) return; update('cellButtons', buttons.filter((_, i) => i !== index)); setSelected(Math.max(0, index - 1)); }}>{T('delete', 'Delete')}</Button>
        <Button size="small" className={button ? '' : ' disable'} aria-label={T('moveUp', 'Move Up')} onClick={() => move(-1)}><svg width="12" height="10" viewBox="0 0 12 10" aria-hidden="true"><path d="M6 1.5 10.5 8.5h-9z" fill="currentColor" /></svg></Button>
        <Button size="small" className={button ? '' : ' disable'} aria-label={T('moveDown', 'Move Down')} onClick={() => move(1)}><svg width="12" height="10" viewBox="0 0 12 10" aria-hidden="true"><path d="M6 8.5 1.5 1.5h9z" fill="currentColor" /></svg></Button>
      </div>
      <FormatOptionList className="gc-format-buttons-list" height={token.controlHeight * 8}
        options={buttons.map((_, i) => ({ key: String(i), label: `Cell Button ${i}`, selected: i === index }))}
        onSelect={(key) => setSelected(Number(key))} />
      <div className="gc-format-buttons-detail">
        {button && <>
          {/* TASK 146: the trial keeps the editor in the DOM but invisible until a button is selected
           * (visibility:hidden keeps the a11y controls addressable, like its clipped canvas panel);
           * with no buttons the panel shows empty on both sides. */}
          <div className={`gc-format-buttons-column${raw ? '' : ' gc-format-buttons-column-hidden'}`}>
            <Check text={T('enable', 'Enable')} checked={button.enabled !== false} onChange={(value) => edit('enabled', value)} />
            <Check text={T('useButtonStyle', 'UseButtonStyle')} checked={!!button.useButtonStyle} onChange={(value) => edit('useButtonStyle', value)} />
            <Field label={T('position2', 'Position')}><Select className="gc-format-button-position" aria-label={T('position2', 'Position')} value={String(button.position ?? '')} onChange={(v) => edit('position', v === '' ? '' : Number(v))} items={[{ text: '', value: '' }, { text: T('left', 'Left'), value: '0' }, { text: T('right', 'Right'), value: '1' }]} /></Field>
            <Field label={T('width', 'Width')}><Spinner className="gc-format-button-width" value={Number(button.width ?? 0)} onChange={(v) => edit('width', v)} ariaLabel={T('width', 'Width')} /></Field>
            <Field label={T('caption', 'Caption')}><Input className="gc-format-button-caption-text" aria-label={T('caption', 'Caption')} value={button.caption} onChange={(v) => edit('caption', v)} /></Field>
            <Field label={T('backColor', 'BackColor')}><ColorField className="gc-format-button-backcolor" value={button.buttonBackColor} onChange={(v) => edit('buttonBackColor', v)} label={T('backColor', 'BackColor')} designer={designer} /></Field>
            <Field label={T('hoverBackColor', 'Hover BackColor')}><ColorField className="gc-format-button-hovercolor" value={button.hoverBackColor} onChange={(v) => edit('hoverBackColor', v)} label={T('hoverBackColor', 'Hover BackColor')} designer={designer} /></Field>
            <Field label={T('imageType', 'Image Type')}><Select className="gc-format-button-imagetype" aria-label={T('imageType', 'Image Type')} value={Number(button.imageType)} onChange={(v) => edit('imageType', Number(v))} items={IMAGE_TYPES.map((item) => ({ text: item.text, value: String(item.value) }))} /></Field>
            <Field label={T('visibility', 'Visibility')}><Select className="gc-format-button-visibility" aria-label={T('visibility', 'Visibility')} value={Number(button.visibility)} onChange={(v) => edit('visibility', Number(v))} items={[{ text: T('always', 'Always'), value: '0' }, { text: T('onSelected', 'On Selection'), value: '1' }, { text: T('onEditing', 'On Edit'), value: '2' }]} /></Field>
            <Field label={T('command', 'Command')}><Select className="gc-format-button-command" aria-label={T('command', 'Command')} value={String(button.command ?? 'none')} onChange={(v) => edit('command', v)} items={commands.map((name) => ({ text: name, value: name }))} /></Field>
          </div>
          <div className={`gc-format-buttons-column${raw ? '' : ' gc-format-buttons-column-hidden'}`}>
            <Field label={T('imageSrc', 'Image Src')}><span className="gc-format-button-src-row"><Input className={`gc-format-button-imagesrc${raw ? '' : ' gc-format-button-imagesrc-empty'}`} value={button.imageSrc} onChange={(v) => edit('imageSrc', v)} />
              {/* TASK 146: the trial exposes a named "Select File" button; its file input carries
               * role="none" in the accessibility tree (battery control kind `none`). */}
              <Button size="small" htmlType="button" className="gc-format-button-select-file" onClick={() => fileInput.current?.click()}>{T('selectFile', 'Select File')}</Button>
              <input ref={fileInput} className="gc-format-button-file" type="file" role="none" accept="image/*" onChange={(event) => { const file = event.target.files?.[0]; if (!file) return; const reader = new FileReader(); reader.onload = () => edit('imageSrc', String(reader.result ?? '')); reader.readAsDataURL(file); }} /></span></Field>
            <Field label={T('captionAlign', 'CaptionAlign')}><Select className="gc-format-button-captionalign" aria-label={T('captionAlign', 'CaptionAlign')} value={Number(button.captionAlign)} onChange={(v) => edit('captionAlign', Number(v))} items={[{ text: T('left', 'Left'), value: '0' }, { text: T('right', 'Right'), value: '1' }]} /></Field>
            <Field label={T('imageWidth', 'ImageWidth')}><Spinner className="gc-format-button-imagewidth" value={Number(button.imageWidth ?? 0)} onChange={(v) => edit('imageWidth', v)} ariaLabel={T('imageWidth', 'ImageWidth')} /></Field>
            <Field label={T('imageHeight', 'ImageHeight')}><Spinner className="gc-format-button-imageheight" value={Number(button.imageHeight ?? 0)} onChange={(v) => edit('imageHeight', v)} ariaLabel={T('imageHeight', 'ImageHeight')} /></Field>
            <Label text={T('preview2', 'Preview')} />
            <div className="gc-format-button-preview" aria-label={T('preview2', 'Preview')}><span className={`gc-format-button-draw${button.useButtonStyle ? ' gc-format-button-draw-style' : ''}`}>{String(button.imageSrc) && Number(button.imageType) === 1 ? '🖼' : ''}{String(button.caption ?? '')}</span></div>
          </div>
        </>}
      </div>
    </div>
  );
};
