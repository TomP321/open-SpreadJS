import React, { useState, type FC } from 'react';
import { Button, Flex } from 'antd';
import { useFormatDialogContext } from './format-dialog-context.ts';
import { buildGradientObject, gradientCss } from './fill-effect.ts';
import { T } from './t.ts';
import { fmt, paletteName } from './format-labels.ts';
import { PALETTE_ROWS, paletteColor } from './palette-colors.ts';
import { ColorDropdown } from './FormatColorDropdown.tsx';
import { type FillState, readFillState } from './fill-tab-state.ts';
import { PatternPreview } from './PatternPreview.tsx';
import { FillPatternCombo } from './FillPatternCombo.tsx';
import { MoreColorsPopup } from './MoreColorsPopup.tsx';
import { FillEffectPopup } from './FillEffectPopup.tsx';

export const FillTab: FC = () => {
  const { data, update, designer } = useFormatDialogContext();
  const state = readFillState(data);
  const gc = designer.gc;
  const edit = (patch: Partial<FillState>): void =>
    update('fill', { ...state, ...patch });
  const clearGradient = { gradient: undefined, gradientState: undefined };
  const bgValue = state.bg === null || state.bg === undefined ? '' : state.bg;
  const background = bgValue === '' ? 'transparent' : paletteColor(gc, bgValue);
  const patternForeground =
    state.patternColor === ''
      ? '#000000'
      : paletteColor(gc, state.patternColor);
  const [effectOpen, setEffectOpen] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);
  const fillGradient = (v: string) =>
    edit({ bg: v, patternType: undefined, ...clearGradient });
  return (
    <div className="gc-format-fill-layout">
      <Flex wrap align="start" gap="middle">
        <Flex vertical gap="small" className="gc-fill-column">
          <div className="gc-fill-lbl gc-fill-lbl-bg">
            {fmt(designer, 'backColor', 'Background Color:')}
          </div>
          <Button
            size="small"
            tabIndex={-1}
            data-dialog-focus-ignore
            data-dialog-default-enter
            aria-label={T('noColor', 'No Color')}
            className="gc-fill-nocolor"
            onClick={() =>
              edit({ bg: null, patternType: undefined, ...clearGradient })
            }
          >
            {T('noColor', 'No Color')}
          </Button>
          <div className="gc-fill-palette">
            {PALETTE_ROWS.map((row, rowIndex) => (
              <React.Fragment key={rowIndex}>
                {rowIndex === 1 || rowIndex === PALETTE_ROWS.length - 1 ? (
                  <div className="gc-num-palette-space" />
                ) : null}
                <div className="gc-num-palette-row">
                  {row.map((name) => (
                    <div
                      key={name}
                      role="option"
                      aria-label={paletteName(designer, name)}
                      title={paletteName(designer, name)}
                      className="gc-num-palette-swatch"
                      style={{ background: paletteColor(gc, name) }}
                      onClick={() => fillGradient(name)}
                    />
                  ))}
                </div>
              </React.Fragment>
            ))}
          </div>
          <Flex wrap gap="small">
            <Button
              size="small"
              tabIndex={-1}
              data-dialog-focus-ignore
              data-dialog-default-enter
              aria-label={T('fillEffect', 'Fill Effect...')}
              className="gc-fill-effect-button"
              onClick={() => setEffectOpen(true)}
            >
              {T('fillEffect', 'Fill Effect...')}
            </Button>
            <Button
              size="small"
              tabIndex={-1}
              data-dialog-focus-ignore
              data-dialog-default-enter
              aria-label={T('moreColors', 'More Colors...')}
              className="gc-fill-morecolors-button"
              onClick={() => setMoreOpen(true)}
            >
              {T('moreColors', 'More Colors...')}
            </Button>
          </Flex>
        </Flex>
        <Flex vertical gap="small" className="gc-fill-column">
          <div className="gc-fill-lbl gc-fill-lbl-patcol">
            {fmt(designer, 'patternColor', 'Pattern Color:')}
          </div>
          <ColorDropdown
            className="gc-fill-patcol-dd"
            gc={gc}
            designer={designer}
            value={state.patternColor}
            ariaLabel={fmt(designer, 'patternColor', 'Pattern Color:')}
            onChange={(v) => edit({ patternColor: v })}
          />
          <div className="gc-fill-lbl gc-fill-lbl-patstyle">
            {fmt(designer, 'patternStyle', 'Pattern Style:')}
          </div>
          <FillPatternCombo
            value={state.patternType}
            patternColor={patternForeground}
            backgroundColor={bgValue === '' ? 'transparent' : background}
            onChange={(v) => edit({ patternType: v, ...clearGradient })}
          />
        </Flex>
      </Flex>
      <fieldset className="gc-fill-sample">
        <legend>{fmt(designer, 'sample', 'Sample')}</legend>
        <div className="gc-fill-sample-box">
          {state.gradient && state.gradientState ? (
            <div
              style={{
                width: '100%',
                height: '100%',
                background: gradientCss(
                  (name) => paletteColor(gc, name),
                  state.gradientState!,
                ),
              }}
            />
          ) : (
            <PatternPreview
              type={state.patternType}
              fg={patternForeground}
              bg={background}
              width={600}
              height={60}
            />
          )}
        </div>
      </fieldset>
      {moreOpen && (
        <MoreColorsPopup
          gc={gc}
          designer={designer}
          initial={bgValue}
          onPick={(name) => {
            fillGradient(name);
            setMoreOpen(false);
          }}
          onClose={() => setMoreOpen(false)}
        />
      )}
      {effectOpen && (
        <FillEffectPopup
          gc={gc}
          designer={designer}
          initial={
            state.gradientState ?? {
              color1: '#ffffff',
              color2: '#5B9BD5',
              shading: 'Horizontal',
            }
          }
          onPick={(v) => {
            edit({
              bg: undefined,
              patternType: undefined,
              gradientState: v,
              gradient: buildGradientObject(
                (name) => paletteColor(gc, name),
                v,
              ),
            });
            setEffectOpen(false);
          }}
          onClose={() => setEffectOpen(false)}
        />
      )}
      {/* TASK 146 (format-cells tab "Fill" ctrl textarea): the trial keeps its off-screen
       * list-editor slot attached to every canvas list tab. */}
      <textarea
        className="gc-format-hidden-editor"
        aria-hidden="true"
        tabIndex={-1}
        value=""
        readOnly
      />
    </div>
  );
};
