import { type FC } from 'react';
import { Button } from 'antd';
import { resolveText } from '../resolve.ts';
import { FormatCheck as Check } from './FormatCheck.tsx';
import { FormatSpinner as Spinner } from './FormatSpinner.tsx';
import { DecorationIconTable } from './DecorationIconTable.tsx';
import { useFormatDialogContext } from './format-dialog-context.ts';
import { T } from './t.ts';
import { fmt } from './format-labels.ts';
import { Label } from './FormatLabel.tsx';
import { ColorDropdown } from './FormatColorDropdown.tsx';
import { at } from './at.ts';
import { ADD_ICON, DELETE_ICON } from './decoration-icons.tsx';

/* Decoration tab — official structure: Corner Fold (position checkboxes bitmask 1/2/4/8,
 * size, color) and Icons (Add/Delete plus a Src/Position/Width/Height grid). */
const ICON_POSITIONS = [
  { text: '${res.dialogs.left}', value: '0' },
  { text: '${res.dialogs.right}', value: '1' },
  { text: '${res.dialogs.leftOfText}', value: '2' },
  { text: '${res.dialogs.rightOfText}', value: '3' },
  { text: '${res.dialogs.outsideLeft}', value: '4' },
  { text: '${res.dialogs.outsideRight}', value: '5' },
];

export const DecorationTab: FC = () => {
  const { data, update, designer } = useFormatDialogContext();
  // The decoration tab stores its fold and icon records under a dynamic DialogData key.
  const decoration = (data.decoration ?? {}) as {
    cornerFold?: { position?: number; size?: number; color?: string };
    icons?: {
      src?: string;
      position?: number;
      width?: number;
      height?: number;
    }[];
  };
  const fold = decoration.cornerFold ?? {};
  const position = Number(fold.position ?? 0);
  const icons = decoration.icons ?? [];
  const setFold = (next: Partial<Required<typeof fold>>): void =>
    update('decoration', {
      ...decoration,
      cornerFold: {
        position,
        size: Number(fold.size ?? 0),
        color: String(fold.color ?? ''),
        ...next,
      },
    });
  const setIcons = (next: typeof icons): void =>
    update('decoration', { ...decoration, icons: next });
  return (
    <div className="gc-format-decoration-layout">
      <fieldset className="gc-label-line" style={at(2, 5, 626)}>
        <legend>{T('cornerFold', 'Corner Fold')}</legend>
      </fieldset>
      <Label text={T('position', 'Position:')} style={at(20, 35.7)} />
      {['Left Top', 'Right Top', 'Left Bottom', 'Right Bottom'].map(
        (text, i) => (
          <Check
            key={text}
            text={T(
              [
                'foldLeftTop',
                'foldRightTop',
                'foldLeftBottom',
                'foldRightBottom',
              ][i],
              text,
            )}
            className={`gc-at-check gc-at-check-text-below gc-format-fold-${i}`}
            style={at(23, 55.7 + 24 * i, 396, 20)}
            checked={!!(position & (1 << i))}
            onChange={(checked) =>
              setFold({
                position: checked ? position | (1 << i) : position & ~(1 << i),
              })
            }
          />
        ),
      )}
      {/* TASK 146 (format-cells tab "Decoration"): Size is a spinner (field + Increase/
       * Decrease), Color is a swatch combo with a dropdown button; Delete stays enabled-styled. */}
      <Label text={T('size', 'Size:')} style={at(425, 35.7)} />
      <Spinner
        className="gc-format-fold-size"
        style={at(425, 59.7, 150, 24)}
        value={Number(fold.size ?? 0)}
        onChange={(v) => setFold({ size: v })}
        ariaLabel={fmt(designer, 'size', 'Size:')}
        min={0}
      />
      <Label text={T('color2', 'Color:')} style={at(425, 103.7)} />
      <ColorDropdown
        className="gc-format-fold-color-dd"
        style={at(425, 127.7, 150, 24)}
        gc={designer.gc}
        designer={designer}
        value={String(fold.color ?? '')}
        ariaLabel={fmt(designer, 'color2', 'Color:')}
        onChange={(v) => setFold({ color: v })}
      />
      <fieldset className="gc-label-line" style={at(2, 161.7, 626)}>
        <legend>{T('icons', 'Icons')}</legend>
      </fieldset>
      <Button
        size="small"
        className="gc-cb-tool gc-format-icon-add"
        style={at(0, 192.4, 56.4, 26)}
        onClick={() =>
          setIcons([...icons, { src: '', position: 1, width: 16, height: 16 }])
        }
      >
        <span className="gc-cb-tool-icon">{ADD_ICON}</span>
        {T('add', 'Add')}
      </Button>
      <Button
        size="small"
        className={`gc-cb-tool gc-format-icon-delete${icons.length ? '' : ' disable'}`}
        style={at(61.4, 192.4, 69.7, 26)}
        onClick={() => icons.length && setIcons(icons.slice(0, -1))}
      >
        <span className="gc-cb-tool-icon">{DELETE_ICON}</span>
        {T('delete', 'Delete')}
      </Button>
      <div className="gc-format-icons-box" style={at(0, 228.4, 620, 204)}>
        <DecorationIconTable
          icons={icons}
          onChange={setIcons}
          positions={ICON_POSITIONS.map((item) => ({
            ...item,
            text: resolveText(item.text, designer.resources),
          }))}
        />
      </div>
    </div>
  );
};
