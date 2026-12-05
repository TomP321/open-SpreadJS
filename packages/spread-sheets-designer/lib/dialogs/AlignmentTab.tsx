import { type FC } from 'react';
import { Button, Flex } from 'antd';
import { resolveText } from '../resolve.ts';
import { FormatSelect as Select } from './FormatSelect.tsx';
import { FormatCheck as Check } from './FormatCheck.tsx';
import { FormatSpinner as Spinner } from './FormatSpinner.tsx';
import { useFormatDialogContext } from './format-dialog-context.ts';
import { T } from './t.ts';
import { fmt } from './format-labels.ts';
import { OrientationDial } from './OrientationDial.tsx';

/* Checkbox of the Alignment tab as the trial draws it (TASK 152 `domp-official`/`batt` sweep): the
 * role=checkbox element is the 16x19 BOX (cursor auto, transparent, borderless — it computes
 * color:currentColor in both themes), the caption is a sibling OUTSIDE the role element, and the
 * ROW wrapper is the Tab stop (the trial's `div.gc-check-box-container[tabindex=0]`; the battery's
 * Tab walk reports `div|<caption>` for it). Same widget as the shared CustomCheckbox, so delegate. */
const H_ALIGN_ITEMS = [
  { text: '${res.formatDialog.generalAlign}', value: '3' },
  { text: '${res.formatDialog.left}', value: '0' },
  { text: '${res.formatDialog.center}', value: '1' },
  { text: '${res.formatDialog.right}', value: '2' },
  { text: '${res.formatDialog.centerContinuous}', value: '4' },
  { text: '${res.formatDialog.distributed}', value: '5' },
  { text: '${res.formatDialog.justify}', value: '6' },
];

const V_ALIGN_ITEMS = [
  { text: '${res.formatDialog.top}', value: '0' },
  { text: '${res.formatDialog.center}', value: '1' },
  { text: '${res.formatDialog.bottom}', value: '2' },
  { text: '${res.formatDialog.justify}', value: '3' },
];

const TEXT_DIRECTION_ITEMS = [
  { text: '', value: '' },
  { text: '${res.formatDialog.context}', value: '0' },
  { text: '${res.formatDialog.leftToRight}', value: '1' },
  { text: '${res.dialogs.rightToLeft}', value: '2' },
];

/* Alignment tab, positioned like the trial: titled groups with rules and combo rows on the left
 * (Horizontal/Vertical + Indent, the four control checkboxes, Text direction), and on the right
 * an Orientation box: vertical-text toggle, half-dial and Degrees spinner, all two-way synced.
 * Vertical text and a rotation angle are mutually exclusive, exactly like the trial: picking one
 * resets the other (vertical text clears the angle to 0, any angle edit clears the toggle). */
export const AlignmentTab: FC = () => {
  const { data, update, designer } = useFormatDialogContext();
  const bool = (key: string): boolean => !!data[key];
  const loc = (
    items: { text: string; value: string }[],
  ): { text: string; value: string }[] =>
    items.map((item) => ({
      ...item,
      text: resolveText(item.text, designer.resources),
    }));
  const angle = Number(data.orientation ?? 0);
  const setAngle = (deg: number): void => {
    update('orientation', deg);
    if (bool('verticalText')) update('verticalText', false);
  };
  const toggleVertical = (): void => {
    const next = !bool('verticalText');
    update('verticalText', next);
    if (next) update('orientation', 0);
  };
  const direction = data.textDirection;
  return (
    <div className="gc-format-alignment-layout">
      <Flex vertical gap="small" className="gc-format-detail-column">
        <div className="gc-align-head gc-align-head-ta">
          <span>{T('textAlignment', 'Text alignment')}</span>
        </div>
        <div className="gc-align-lbl gc-align-lbl-h">
          {fmt(designer, 'horizontalAlignment', 'Horizontal:')}
        </div>
        <Select
          className="gc-format-align-combo gc-format-halign"
          aria-label={fmt(designer, 'horizontalAlignment', 'Horizontal:')}
          value={data.hAlign ?? 3}
          onChange={(v) => update('hAlign', Number(v))}
          items={loc(H_ALIGN_ITEMS)}
        />
        <div className="gc-align-lbl gc-align-lbl-v">
          {fmt(designer, 'verticalAlignment', 'Vertical:')}
        </div>
        <Select
          className="gc-format-align-combo gc-format-valign"
          aria-label={fmt(designer, 'verticalAlignment', 'Vertical:')}
          value={data.vAlign ?? 0}
          onChange={(v) => update('vAlign', Number(v))}
          items={loc(V_ALIGN_ITEMS)}
        />
        <div className="gc-align-lbl gc-align-lbl-i">
          {fmt(designer, 'indent', 'Indent:')}
        </div>
        <Spinner
          className="gc-format-indent-spinner"
          ariaLabel={fmt(designer, 'indent', 'Indent:')}
          value={Number(data.indent ?? 0)}
          min={0}
          max={255}
          onChange={(v) => update('indent', v)}
        />
        <div className="gc-align-head gc-align-head-tc">
          <span>{T('textControl', 'Text control')}</span>
        </div>
        <Check
          className="gc-align-check-wrap"
          text={fmt(designer, 'wrapText', 'Wrap text')}
          checked={bool('wrapText')}
          onChange={(v) => update('wrapText', v)}
        />
        <Check
          className="gc-align-check-shrink"
          text={fmt(designer, 'shrink', 'Shrink to fit')}
          checked={bool('shrinkToFit')}
          onChange={(v) => update('shrinkToFit', v)}
        />
        <Check
          className="gc-align-check-merge"
          text={fmt(designer, 'merge', 'Merge cells')}
          checked={bool('mergeCells')}
          onChange={(v) => update('mergeCells', v)}
        />
        <Check
          className="gc-align-check-ellipsis"
          text={T('showEllipsis', 'Show Ellipsis')}
          checked={bool('showEllipsis')}
          onChange={(v) => update('showEllipsis', v)}
        />
        <div className="gc-align-head gc-align-head-rtl">
          <span>{T('rightToLeft', 'Right-to-left')}</span>
        </div>
        <div className="gc-align-lbl gc-align-lbl-d">
          {fmt(designer, 'textDirection', 'Text direction:')}
        </div>
        <Select
          className="gc-format-align-combo gc-format-direction"
          aria-label={fmt(designer, 'textDirection', 'Text direction:')}
          value={
            direction === undefined || direction === null
              ? ''
              : String(direction)
          }
          onChange={(v) =>
            update('textDirection', v === '' ? undefined : Number(v))
          }
          items={loc(TEXT_DIRECTION_ITEMS)}
        />
      </Flex>
      <fieldset className="gc-format-orientation-group">
        <legend className="gc-format-orientation-title">
          {fmt(designer, 'orientation', 'Orientation')}
        </legend>
        <Flex gap="small" align="stretch" wrap>
          {/* TASK 146 (format-cells tab "Alignment"): the trial exposes the vertical-text widget as a
           * button named "Text" whose innerText is the single string "T e x t" (letters stacked by
           * vertical writing mode); our own rendering reproduces both. */}
          <Button
            size="small"
            className={`gc-format-vertical-text${bool('verticalText') ? ' selected' : ''}`}
            tabIndex={-1}
            data-dialog-focus-ignore
            data-dialog-default-enter
            type={bool('verticalText') ? 'primary' : 'default'}
            aria-pressed={bool('verticalText')}
            aria-label={fmt(designer, 'textWord', 'Text')}
            onClick={toggleVertical}
          >
            <span className="gc-format-vertical-text-inner">T e x t</span>
          </Button>
          <OrientationDial angle={angle} onChange={setAngle} />
        </Flex>
        <Spinner
          className="gc-format-degrees-spinner"
          ariaLabel={fmt(designer, 'degrees', 'Degrees')}
          value={angle}
          min={-90}
          max={90}
          onChange={setAngle}
        />
        <div className="gc-format-degrees-label">
          {fmt(designer, 'degrees', 'Degrees')}
        </div>
      </fieldset>
    </div>
  );
};
