import { useState, type FC } from 'react';
import { theme } from 'antd';
import { FormatOptionList } from './FormatOptionList.tsx';
import { useFormatDialogContext } from './format-dialog-context.ts';
import { BUTTON_DEFAULTS } from './cell-button-data.ts';
import { CellButtonToolbar } from './CellButtonToolbar.tsx';
import { CellButtonDetail } from './CellButtonDetail.tsx';
import { at } from './at.ts';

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
  const draft = (data.cellButtonDraft ?? undefined) as
    Record<string, unknown> | undefined;
  const EMPTY_EDITOR_DEFAULTS = {
    enabled: false,
    useButtonStyle: false,
    position: '',
    width: 0,
    caption: '',
    buttonBackColor: '',
    hoverBackColor: '',
    imageType: 5,
    visibility: 0,
    command: 'none',
    imageSrc: '',
    captionAlign: 1,
    imageWidth: 0,
    imageHeight: 0,
  };
  const button: Record<string, unknown> | undefined = raw
    ? {
        ...BUTTON_DEFAULTS,
        ...raw,
        imageWidth:
          (
            raw.imageSize as Record<string, unknown> | undefined
          ) /* Nested image-size record from the cell style. */?.width ??
          BUTTON_DEFAULTS.imageWidth,
        imageHeight:
          (
            raw.imageSize as Record<string, unknown> | undefined
          ) /* Nested image-size record from the cell style. */?.height ??
          BUTTON_DEFAULTS.imageHeight,
      }
    : { ...EMPTY_EDITOR_DEFAULTS, ...draft };
  const edit = (key: string, value: unknown): void => {
    if (!raw) {
      update('cellButtonDraft', { ...(draft ?? {}), [key]: value });
      return;
    }
    const next = buttons.map((item, i) => {
      if (i !== index) return item;
      // TASK 149 (ex/fc-cellbutton add-*): editing marks the button so the commit writes the trial's
      // edited shape (changed fields + hover #d3d3d3) instead of the untouched default record.
      const merged: Record<string, unknown> = {
        ...BUTTON_DEFAULTS,
        ...item,
        [key]: value,
        __touched: true,
      };
      if (key === 'imageWidth' || key === 'imageHeight') {
        merged.imageSize = {
          width:
            key === 'imageWidth' ? Number(value) : Number(merged.imageWidth),
          height:
            key === 'imageHeight' ? Number(value) : Number(merged.imageHeight),
        };
        delete merged.imageWidth;
        delete merged.imageHeight;
      }
      return merged;
    });
    update('cellButtons', next);
  };
  const move = (offset: number): void => {
    const target = index + offset;
    if (target < 0 || target >= buttons.length) return;
    const next = [...buttons];
    [next[index], next[target]] = [next[target], next[index]];
    update('cellButtons', next);
    setSelected(target);
  };
  return (
    <div className="gc-format-buttons-layout">
      <CellButtonToolbar
        hasButton={!!button}
        onAdd={() => {
          update('cellButtons', [
            ...buttons,
            { ...BUTTON_DEFAULTS, ...(data.cellButtonDraft ?? {}) },
          ]);
          update('cellButtonDraft', undefined);
          setSelected(buttons.length);
        }}
        onDelete={() => {
          if (!raw) return;
          update(
            'cellButtons',
            buttons.filter((_, i) => i !== index),
          );
          setSelected(Math.max(0, index - 1));
        }}
        onMove={move}
      />
      <div className="gc-cb-list-box" style={at(0, 36, 132, 377)}>
        <FormatOptionList
          className="gc-format-buttons-list"
          height={token.controlHeight * 8}
          options={buttons.map((_, i) => ({
            key: String(i),
            label: `Cell Button ${i}`,
            selected: i === index,
          }))}
          onSelect={(key) => setSelected(Number(key))}
        />
      </div>
      <div className="gc-cb-detail-box" style={at(142, 36, 490, 377)} />
      {/* TASK 146: the trial keeps the editor in the DOM but invisible until a button is selected
       * (visibility:hidden keeps the a11y controls addressable, like its clipped canvas panel);
       * with no buttons the panel shows empty on both sides. */}
      {button && (
        <CellButtonDetail
          button={button}
          designer={designer}
          hidden={!raw}
          edit={edit}
        />
      )}
    </div>
  );
};
