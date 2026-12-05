import { useRef, type FC } from 'react';
import { Button } from 'antd';
import type { DesignerApi as Designer } from '../designer-api.ts';
import { FormatInput as Input } from './FormatInput.tsx';
import { FormatSelect as Select } from './FormatSelect.tsx';
import { FormatCheck as Check } from './FormatCheck.tsx';
import { FormatSpinner as Spinner } from './FormatSpinner.tsx';
import { ColorField } from './FormatColorField.tsx';
import { Label } from './FormatLabel.tsx';
import { T } from './t.ts';
import { at } from './at.ts';
import { IMAGE_TYPES, BUTTON_COMMANDS } from './cell-button-data.ts';

interface DetailProps {
  button: Record<string, unknown>;
  designer: Designer;
  hidden: boolean;
  edit: (key: string, value: unknown) => void;
}

const POSITION_ITEMS = (): { text: string; value: string }[] => [
  { text: '', value: '' },
  { text: T('left', 'Left'), value: '0' },
  { text: T('right', 'Right'), value: '1' },
];
const LEFT_RIGHT = (): { text: string; value: string }[] => [
  { text: T('left', 'Left'), value: '0' },
  { text: T('right', 'Right'), value: '1' },
];

/* Two columns of fields inside the detail box; every position is measured on the reference
 * (label x 159 / field x 254 on the left, label x 398 / field x 493 on the right). */
export const CellButtonDetail: FC<DetailProps> = ({
  button,
  designer,
  hidden,
  edit,
}) => {
  const fileInput = useRef<HTMLInputElement>(null);
  const field = at;
  return (
    <div className="gc-format-buttons-detail">
      <div
        className={`gc-format-buttons-column${hidden ? ' gc-format-buttons-column-hidden' : ''}`}
      >
        <Check
          className="gc-at-check"
          style={field(152, 47, 259, 20)}
          text={T('enable', 'Enable')}
          checked={button.enabled !== false}
          onChange={(value) => edit('enabled', value)}
        />
        <Check
          className="gc-at-check"
          style={field(152, 85, 259, 20)}
          text={T('useButtonStyle', 'UseButtonStyle')}
          checked={!!button.useButtonStyle}
          onChange={(value) => edit('useButtonStyle', value)}
        />
        <Label text={T('position2', 'Position')} style={field(159, 131)} />
        <Select
          className="gc-format-button-position"
          style={field(254, 126, 120, 24)}
          aria-label={T('position2', 'Position')}
          value={String(button.position ?? '')}
          onChange={(v) => edit('position', v === '' ? '' : Number(v))}
          items={POSITION_ITEMS()}
        />
        <Label text={T('width', 'Width')} style={field(159, 165)} />
        <Spinner
          className="gc-format-button-width"
          style={field(254, 160, 120, 24)}
          value={Number(button.width ?? 0)}
          onChange={(v) => edit('width', v)}
          ariaLabel={T('width', 'Width')}
        />
        <Label text={T('caption', 'Caption')} style={field(159, 199)} />
        <Input
          className="gc-format-button-caption-text"
          style={field(254, 194, 120, 24)}
          aria-label={T('caption', 'Caption')}
          value={button.caption}
          onChange={(v) => edit('caption', v)}
        />
        <Label text={T('backColor', 'BackColor')} style={field(159, 233)} />
        <div style={field(254, 228, 120, 24)}>
          <ColorField
            className="gc-format-button-backcolor"
            width={120}
            value={button.buttonBackColor || '#ffffff'}
            onChange={(v) => edit('buttonBackColor', v)}
            label={T('backColor', 'BackColor')}
            designer={designer}
          />
        </div>
        <Label
          text={T('hoverBackColor', 'Hover BackColor')}
          style={field(159, 267)}
        />
        <div style={field(254, 262, 120, 24)}>
          <ColorField
            className="gc-format-button-hovercolor"
            width={120}
            value={button.hoverBackColor || '#d3d3d3'}
            onChange={(v) => edit('hoverBackColor', v)}
            label={T('hoverBackColor', 'Hover BackColor')}
            designer={designer}
          />
        </div>
        <Label text={T('imageType', 'Image Type')} style={field(159, 301)} />
        <Select
          className="gc-format-button-imagetype"
          style={field(254, 296, 120, 24)}
          aria-label={T('imageType', 'Image Type')}
          value={Number(button.imageType)}
          onChange={(v) => edit('imageType', Number(v))}
          items={IMAGE_TYPES.map((item) => ({
            text: item.text,
            value: String(item.value),
          }))}
        />
        <Label text={T('visibility', 'Visibility')} style={field(159, 335)} />
        <Select
          className="gc-format-button-visibility"
          style={field(254, 330, 120, 24)}
          aria-label={T('visibility', 'Visibility')}
          value={Number(button.visibility)}
          onChange={(v) => edit('visibility', Number(v))}
          items={[
            { text: T('always', 'Always'), value: '0' },
            { text: T('onSelected', 'On Selection'), value: '1' },
            { text: T('onEditing', 'On Edit'), value: '2' },
          ]}
        />
        <Label text={T('command', 'Command')} style={field(159, 369)} />
        <Select
          className="gc-format-button-command"
          style={field(254, 364, 120, 24)}
          aria-label={T('command', 'Command')}
          value={String(button.command ?? 'none')}
          onChange={(v) => edit('command', v)}
          items={BUTTON_COMMANDS.map((name) => ({ text: name, value: name }))}
        />
      </div>
      <div
        className={`gc-format-buttons-column${hidden ? ' gc-format-buttons-column-hidden' : ''}`}
      >
        <Label text={T('imageSrc', 'Image Src')} style={field(398, 58)} />
        {/* The reference exposes only the "Select File" button for the source; the text field stays in the
         * DOM (typed or pasted sources still work) but is not laid out. */}
        <Input
          className={`gc-format-button-imagesrc${hidden ? ' gc-format-button-imagesrc-empty' : ''}`}
          style={field(493, 52, 1, 1)}
          value={button.imageSrc}
          onChange={(v) => edit('imageSrc', v)}
        />
        <Button
          size="small"
          htmlType="button"
          className="gc-format-button-select-file"
          style={field(493, 51.5, 70, 20)}
          onClick={() => fileInput.current?.click()}
        >
          {T('selectFile', 'Select File')}
        </Button>
        {/* TASK 146: the trial exposes a named "Select File" button; its file input carries
         * role="none" in the accessibility tree (battery control kind `none`). */}
        <input
          ref={fileInput}
          className="gc-format-button-file"
          type="file"
          role="none"
          accept="image/*"
          onChange={(event) => {
            const file = event.target.files?.[0];
            if (!file) return;
            const reader = new FileReader();
            reader.onload = () => edit('imageSrc', String(reader.result ?? ''));
            reader.readAsDataURL(file);
          }}
        />
        <Label
          text={T('captionAlign', 'CaptionAlign')}
          style={field(398, 98)}
        />
        <Select
          className="gc-format-button-captionalign"
          style={field(493, 93, 120, 24)}
          aria-label={T('captionAlign', 'CaptionAlign')}
          value={Number(button.captionAlign)}
          onChange={(v) => edit('captionAlign', Number(v))}
          items={LEFT_RIGHT()}
        />
        <Label text={T('imageWidth', 'ImageWidth')} style={field(398, 138)} />
        <Spinner
          className="gc-format-button-imagewidth"
          style={field(493, 133, 120, 24)}
          value={Number(button.imageWidth ?? 0)}
          onChange={(v) => edit('imageWidth', v)}
          ariaLabel={T('imageWidth', 'ImageWidth')}
        />
        <Label text={T('imageHeight', 'ImageHeight')} style={field(398, 178)} />
        <Spinner
          className="gc-format-button-imageheight"
          style={field(493, 173, 120, 24)}
          value={Number(button.imageHeight ?? 0)}
          onChange={(v) => edit('imageHeight', v)}
          ariaLabel={T('imageHeight', 'ImageHeight')}
        />
        <fieldset className="gc-box-group" style={field(407, 228, 210, 147)}>
          <legend>{T('preview2', 'Preview')}</legend>
        </fieldset>
        <div
          className="gc-format-button-preview"
          style={field(427, 263, 170, 90)}
          aria-label={T('preview2', 'Preview')}
        >
          <span
            className={`gc-format-button-draw${button.useButtonStyle ? ' gc-format-button-draw-style' : ''}`}
          >
            {String(button.imageSrc) && Number(button.imageType) === 1
              ? '🖼'
              : ''}
            {String(button.caption ?? '')}
          </span>
        </div>
      </div>
    </div>
  );
};
