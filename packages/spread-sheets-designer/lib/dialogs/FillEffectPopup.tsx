import { useState, type FC } from 'react';
import { Button, Modal, theme } from 'antd';
import type { DesignerApi as Designer } from '../designer-api.ts';
import type { GCRoot } from '../core-internals.ts';
import { resolveText, uiKey } from '../resolve.ts';
import { CustomRadioGroup } from './custom-widgets.tsx';
import { TemplateRadio } from './TemplateRadio.tsx';
import { FormatTabStrip } from './FormatTabStrip.tsx';
import { useDialogSurfaceStyle } from './useDialogSurfaceStyle.ts';
import {
  GRADIENT_SHADINGS,
  gradientCss,
  type GradientState,
} from './fill-effect.ts';
import { T } from './t.ts';
import { paletteColor } from './palette-colors.ts';
import { ColorDropdown } from './FormatColorDropdown.tsx';

/** Fill Effect dialog — the trial's shape (probed 2026-11): a 503x597 dialog titled
 * "Fill Effect" with tabs Gradient (active) / Color (disabled), radios One color
 * (disabled) / Two color (default) / Preset (disabled), Color 1 and Color 2 dropdowns,
 * a Shading styles group (Horizontal default, Vertical, Diagonal up, Diagonal down,
 * From corner, From center), a Variants box with four drawn tiles and a Sample preview.
 * OK writes the trial's gradient object: linear `{degree, stops}` (Horizontal 90,
 * Vertical 0, Diagonal up 45, Diagonal down 135) or `{type:'path', left/top/right/bottom,
 * stops}` for the From corner (0) / From center (0.5) variants. */
interface FillEffectPopupProps {
  gc: GCRoot;
  designer: Designer;
  initial: GradientState;
  onPick: (v: GradientState) => void;
  onClose: () => void;
}

export const FillEffectPopup: FC<FillEffectPopupProps> = ({
  gc,
  designer,
  initial,
  onPick,
  onClose,
}) => {
  const okText = resolveText('${res.ok}', designer.resources) || 'OK';
  const cancelText =
    resolveText('${res.cancel}', designer.resources) || 'Cancel';
  const [fill, setFill] = useState<GradientState>(initial);
  const { token } = theme.useToken();
  const surfaceStyle = useDialogSurfaceStyle();
  const resolve = (name: string): string => paletteColor(gc, name);
  return (
    <Modal
      open
      destroyOnHidden
      centered
      width={token.controlHeight * 17}
      style={{ maxWidth: `calc(100vw - ${token.margin * 2}px)` }}
      title={T('fillEffect2', 'Fill Effect')}
      getContainer={false}
      keyboard={false}
      scrollLock={false}
      focusable={{ trap: false, focusTriggerAfterClose: false }}
      mask={{ closable: true }}
      closable={{ 'aria-label': T('close', 'Close') }}
      zIndex={2100}
      onCancel={onClose}
      footer={[
        <Button key="ok" type="primary" onClick={() => onPick(fill)}>
          {okText}
        </Button>,
        <Button key="cancel" onClick={onClose}>
          {cancelText}
        </Button>,
      ]}
    >
      <FormatTabStrip
        active="gradient"
        announceSelection
        items={[
          { key: 'gradient', label: T('gradient', 'Gradient') },
          {
            key: 'color',
            label: T('gradientTabColor', 'Color'),
            disabled: true,
          },
        ]}
      />
      <div className="gc-fill-effect-body" style={surfaceStyle}>
        <CustomRadioGroup className="gc-fill-effect-colors">
          <TemplateRadio
            checked={false}
            disabled
            onSelect={() => undefined}
            label={T('oneColor', 'One color')}
          />
          <TemplateRadio
            checked
            onSelect={() => undefined}
            label={T('twoColor', 'Two color')}
          />
          <TemplateRadio
            checked={false}
            disabled
            onSelect={() => undefined}
            label={T('preset', 'Preset')}
          />
        </CustomRadioGroup>
        <div className="gc-fill-effect-c1">
          <div className="gc-num-label gc-fe-c1-label">
            {T('color1', 'Color 1')}
          </div>
          <ColorDropdown
            className="gc-fe-color1-dd"
            gc={gc}
            designer={designer}
            value={fill.color1}
            ariaLabel={T('color1', 'Color 1')}
            onChange={(v) => setFill({ ...fill, color1: v })}
          />
        </div>
        <div className="gc-fill-effect-c2">
          <div className="gc-num-label gc-fe-c2-label">
            {T('gradientColor2', 'Color 2')}
          </div>
          <ColorDropdown
            className="gc-fe-color2-dd"
            gc={gc}
            designer={designer}
            value={fill.color2}
            ariaLabel={T('color2', 'Color 2')}
            onChange={(v) => setFill({ ...fill, color2: v })}
          />
        </div>
        <fieldset className="gc-fe-shading">
          <legend>{T('shadingStyles', 'Shading styles')}</legend>
          <CustomRadioGroup>
            {GRADIENT_SHADINGS.map((name) => (
              <TemplateRadio
                key={name}
                checked={fill.shading === name}
                onSelect={() => setFill({ ...fill, shading: name })}
                label={T(uiKey(name), name)}
              />
            ))}
          </CustomRadioGroup>
        </fieldset>
        <fieldset className="gc-fe-variants">
          <legend>{T('variants', 'Variants')}</legend>
          {(
            [
              'Diagonal up',
              'Diagonal down',
              'From corner',
              'From center',
            ] as const
          ) /* Keep GradientShading literal types. */
            .map((name) => (
              <div
                key={name}
                role="button"
                aria-label={`${T('gradient', 'Gradient')} ${T(uiKey(name), name)}`}
                title={T(uiKey(name), name)}
                className={`gc-fe-variant${fill.shading === name ? ' selected' : ''}`}
                style={{
                  background: gradientCss(resolve, { ...fill, shading: name }),
                }}
                onClick={() => setFill({ ...fill, shading: name })}
              />
            ))}
        </fieldset>
        <fieldset className="gc-fe-sample">
          <legend>{T('sample', 'Sample')}</legend>
          <div
            className="gc-fe-sample-box"
            style={{ background: gradientCss(resolve, fill) }}
          />
        </fieldset>
      </div>
    </Modal>
  );
};
