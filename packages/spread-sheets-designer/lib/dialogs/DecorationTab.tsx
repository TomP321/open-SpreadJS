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

/* Decoration tab — official structure: Corner Fold (position checkboxes bitmask 1/2/4/8,
 * size, color) and Icons (Add/Delete plus a Src/Position/Width/Height grid). */
const ICON_POSITIONS = [
  { text: '${res.dialogs.left}', value: '0' }, { text: '${res.dialogs.right}', value: '1' }, { text: '${res.dialogs.leftOfText}', value: '2' },
  { text: '${res.dialogs.rightOfText}', value: '3' }, { text: '${res.dialogs.outsideLeft}', value: '4' }, { text: '${res.dialogs.outsideRight}', value: '5' },
];

export const DecorationTab: FC = () => {
  const { data, update, designer } = useFormatDialogContext();
  // The decoration tab stores its fold and icon records under a dynamic DialogData key.
  const decoration = (data.decoration ?? {}) as { cornerFold?: { position?: number; size?: number; color?: string }; icons?: { src?: string; position?: number; width?: number; height?: number }[] };
  const fold = decoration.cornerFold ?? {};
  const position = Number(fold.position ?? 0);
  const icons = decoration.icons ?? [];
  const setFold = (next: Partial<Required<typeof fold>>): void => update('decoration', { ...decoration, cornerFold: { position, size: Number(fold.size ?? 0), color: String(fold.color ?? ''), ...next } });
  const setIcons = (next: typeof icons): void => update('decoration', { ...decoration, icons: next });
  return (
    <div className="gc-format-decoration-layout">
      <fieldset className="gc-format-fold-group"><legend>{T('cornerFold', 'Corner Fold')}</legend>
        <div className="gc-format-fold-positions">
          <Label text={T('position', 'Position:')} />
          {['Left Top', 'Right Top', 'Left Bottom', 'Right Bottom'].map((text, i) => <Check key={text} text={T(['foldLeftTop', 'foldRightTop', 'foldLeftBottom', 'foldRightBottom'][i], text)} className={`gc-format-fold-${i}`} checked={!!(position & (1 << i))} onChange={(checked) => setFold({ position: checked ? position | (1 << i) : position & ~(1 << i) })} />)}
        </div>
        <div className="gc-format-fold-side">
          {/* TASK 146 (format-cells tab "Decoration"): Size is a spinner (field + Increase/
           * Decrease), Color is a swatch combo with a dropdown button; Delete stays enabled-styled. */}
          <Label text={T('size', 'Size:')} /><Spinner className="gc-format-fold-size" value={Number(fold.size ?? 0)} onChange={(v) => setFold({ size: v })} ariaLabel={fmt(designer, 'size', 'Size:')} min={0} />
          <Label text={T('color2', 'Color:')} /><ColorDropdown className="gc-format-fold-color-dd" gc={designer.gc} designer={designer} value={String(fold.color ?? '')} ariaLabel={fmt(designer, 'color2', 'Color:')} onChange={(v) => setFold({ color: v })} />
        </div>
      </fieldset>
      <fieldset className="gc-format-icons-group"><legend>{T('icons', 'Icons')}</legend>
        <div className="gc-format-icons-toolbar">
          <Button size="small" className="gc-format-icon-add" onClick={() => setIcons([...icons, { src: '', position: 1, width: 16, height: 16 }])}>{T('add', 'Add')}</Button>
          <Button size="small" className={`gc-format-icon-delete${icons.length ? '' : ' disable'}`} onClick={() => icons.length && setIcons(icons.slice(0, -1))}>{T('delete', 'Delete')}</Button>
        </div>
        <DecorationIconTable icons={icons} onChange={setIcons}
          positions={ICON_POSITIONS.map((item) => ({ ...item, text: resolveText(item.text, designer.resources) }))} />
      </fieldset>
    </div>
  );
};
