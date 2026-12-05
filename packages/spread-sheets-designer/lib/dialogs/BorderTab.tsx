import { type FC } from 'react';
import { Button } from 'antd';
import { useFormatDialogContext } from './format-dialog-context.ts';
import { T } from './t.ts';
import { fmt, displayName } from './format-labels.ts';
import { ColorDropdown } from './FormatColorDropdown.tsx';
import {
  LINE_STYLES,
  type BorderEdge,
  type BorderState,
  readBorderState,
  GHOST_OUTER,
  EDGE_NAMES,
  GRID_SAMPLE,
} from './border-tab-state.ts';
import { BorderPreviewSvg } from './BorderPreviewSvg.tsx';
import { PreviewTextCanvas } from './PreviewTextCanvas.tsx';
import { BorderRadiusGroup } from './BorderRadiusGroup.tsx';
import { PresetIcon } from './PresetIcon.tsx';
import { EdgeButtonIcon } from './EdgeButtonIcon.tsx';
import { radioCell } from './radio-cell.ts';

export const BorderTab: FC = () => {
  const { data, update, designer } = useFormatDialogContext();
  const state = readBorderState(data);
  const gc = designer.gc;
  const multi = !!data.selectionMulti;
  const presetLabels = { none: 'None', outline: 'Outline', inside: 'Inside' };
  const presets: (keyof typeof presetLabels)[] = ['none', 'outline', 'inside'];
  const labeledEdges: [BorderEdge, string][] = [
    ['top', 'Top Line'],
    ['hInside', 'Horizontal Inner Line'],
    ['bottom', 'Bottom Line'],
  ];
  const bottomEdges: [BorderEdge, number][] = [
    ['diagonalUp', 6],
    ['left', 56],
    ['vInside', 136],
    ['right', 206],
    ['diagonalDown', 236],
  ];
  const edit = (patch: Partial<BorderState>): void =>
    update('border', { ...state, ...patch });
  const toggle = (edge: BorderEdge): void => {
    // Toggle like the trial: turning an edge OFF keeps a slot marked cleared (null) so OK
    // writes an empty (style 0) border, exactly like the trial's None behavior (probed).
    const next = { ...state.edges };
    if (next[edge]) next[edge] = null;
    else next[edge] = { style: state.style || 1, color: state.color };
    edit({ edges: next });
  };
  const applyPreset = (preset: 'none' | 'outline' | 'inside'): void => {
    const next = { ...state.edges };
    if (preset === 'none') {
      const cleared: BorderState['edges'] = {
        top: null,
        bottom: null,
        left: null,
        right: null,
        diagonalUp: null,
        diagonalDown: null,
      };
      if (multi) Object.assign(cleared, { hInside: null, vInside: null });
      edit({ edges: { ...next, ...cleared }, preset });
      return;
    }
    const border = { style: state.style || 1, color: state.color };
    if (preset === 'outline')
      Object.assign(next, {
        top: border,
        bottom: border,
        left: border,
        right: border,
      });
    else Object.assign(next, { hInside: border, vInside: border });
    edit({ edges: next, preset });
  };
  // Slot state drives the writer; the ghost outline (state.preset) drives the widgets only.
  const GHOST = { style: 1, color: '#000' };
  const shown = (edge: BorderEdge): { style: number; color: string } | null => {
    const value = state.edges[edge];
    if (value !== undefined) return value;
    return GHOST_OUTER.includes(edge) && state.preset !== 'none' ? GHOST : null;
  };
  return (
    <div className="gc-format-border-layout">
      <fieldset className="gc-bd-group">
        <legend>{fmt(designer, 'border', 'Border')}</legend>
        <div className="gc-bd-line-label">{fmt(designer, 'line', 'Line')}</div>
        <div
          className="gc-bd-style-grid"
          role="radiogroup"
          aria-label={T('lineStyle', 'Line style')}
        >
          {[0, 1].map((column) => (
            <div key={column} className="gc-bd-style-col">
              {LINE_STYLES.slice(column * 7, column * 7 + 7).map((item) => (
                <div
                  key={item.name}
                  role="radio"
                  aria-checked={state.style === item.value}
                  aria-label={displayName(designer, item.name)}
                  title={displayName(designer, item.name)}
                  className={`gc-bd-style${state.style === item.value ? ' selected' : ''}`}
                  {...radioCell(
                    state.style === item.value,
                    false,
                    item.value,
                    () => edit({ style: item.value }),
                  )}
                  onClick={() => edit({ style: item.value })}
                >
                  {item.value === 0 ? (
                    <span className="gc-bd-style-none">
                      {fmt(designer, 'none', 'None')}
                    </span>
                  ) : (
                    <svg
                      width="54"
                      height="6"
                      viewBox="0 0 54 6"
                      aria-hidden="true"
                    >
                      {(() => {
                        const g = GRID_SAMPLE[item.value] ?? { w: 1 };
                        return g.double ? (
                          <>
                            <line
                              x1="0"
                              y1="1.5"
                              x2="54"
                              y2="1.5"
                              stroke="#000000"
                              strokeWidth={1}
                            />
                            <line
                              x1="0"
                              y1="4.5"
                              x2="54"
                              y2="4.5"
                              stroke="#000000"
                              strokeWidth={1}
                            />
                          </>
                        ) : (
                          <line
                            x1="0"
                            y1="3"
                            x2="54"
                            y2="3"
                            stroke={g.color ?? '#000000'}
                            strokeWidth={g.w}
                            strokeDasharray={g.dash}
                          />
                        );
                      })()}
                    </svg>
                  )}
                </div>
              ))}
            </div>
          ))}
        </div>
        <div className="gc-bd-color-label">
          {fmt(designer, 'borderColor', 'Color:')}
        </div>
        <ColorDropdown
          className="gc-bd-color-dd"
          gc={gc}
          designer={designer}
          value={state.color}
          ariaLabel={fmt(designer, 'borderColor', 'Color:')}
          onChange={(v) => edit({ color: v })}
        />
      </fieldset>
      <div className="gc-bd-presets-area">
        <fieldset className="gc-bd-line-group gc-bd-presets-group">
          <legend>{fmt(designer, 'presets', 'Presets')}</legend>
        </fieldset>
        <div className="gc-bd-presets">
          {presets.map((preset) => (
            <div key={preset} className="gc-bd-preset-item">
              <Button
                size="small"
                tabIndex={0}
                aria-label={fmt(designer, preset, presetLabels[preset])}
                className={`gc-bd-preset${preset === 'inside' && !multi ? ' disabled' : ''}`}
                onKeyDown={(event) => {
                  if (
                    (event.key === 'Enter' || event.key === ' ') &&
                    !(preset === 'inside' && !multi)
                  ) {
                    event.preventDefault();
                    event.stopPropagation();
                    applyPreset(preset);
                  }
                }}
                onClick={() => {
                  if (preset !== 'inside' || multi) applyPreset(preset);
                }}
              >
                <PresetIcon
                  kind={preset}
                  disabled={preset === 'inside' && !multi}
                />
              </Button>
              <div className="gc-bd-preset-label">
                {fmt(designer, preset, presetLabels[preset])}
              </div>
            </div>
          ))}
        </div>
        <fieldset className="gc-bd-line-group gc-bd-line-fieldset">
          <legend>{fmt(designer, 'line', 'Line')}</legend>
        </fieldset>
        <div className="gc-bd-small-buttons">
          {/* TASK 149 (it enum, formatCells/Bordo): the trial's edge-button accessible names are dialog
           * resources (the five lower buttons already resolve them) — `?lang=it` translates these three too. */}
          {labeledEdges.map(([edge, label], i) => (
            <Button
              size="small"
              key={edge}
              tabIndex={-1}
              data-dialog-focus-ignore
              data-dialog-default-enter
              aria-pressed={!!shown(edge)}
              type={shown(edge) ? 'primary' : 'default'}
              aria-label={displayName(designer, label)}
              className={`gc-bd-small${shown(edge) ? ' selected' : ''}${edge === 'hInside' && !multi ? ' disabled' : ''}`}
              style={{ top: i * 42 }}
              onClick={() => {
                if (edge !== 'hInside' || multi) toggle(edge);
              }}
            >
              <EdgeButtonIcon
                edge={edge}
                active={!!shown(edge)}
                disabled={edge === 'hInside' && !multi}
              />
            </Button>
          ))}
        </div>
        <div className="gc-bd-preview-wrap">
          <BorderPreviewSvg gc={gc} state={state} onToggle={toggle} />
          <PreviewTextCanvas />
        </div>
        <div className="gc-bd-bottom-buttons">
          {bottomEdges.map(([edge, left]) => (
            <Button
              size="small"
              key={edge}
              tabIndex={-1}
              data-dialog-focus-ignore
              data-dialog-default-enter
              aria-pressed={!!shown(edge)}
              type={shown(edge) ? 'primary' : 'default'}
              aria-label={displayName(designer, EDGE_NAMES[edge])}
              className={`gc-bd-small${shown(edge) ? ' selected' : ''}${edge === 'vInside' && !multi ? ' disabled' : ''}`}
              style={{ left }}
              onClick={() => {
                if (edge !== 'vInside' || multi) toggle(edge);
              }}
            >
              <EdgeButtonIcon
                edge={edge}
                active={!!shown(edge)}
                disabled={edge === 'vInside' && !multi}
              />
            </Button>
          ))}
        </div>
      </div>
      <BorderRadiusGroup state={state} edit={edit} />
      <div className="gc-bd-note">
        {fmt(
          designer,
          'borderNote',
          'The selected border style can be applied by clicking the presets, preview diagram, or the buttons above.',
        )}
      </div>
      {/* TASK 146 (format-cells tab "Border" ctrl textarea): the trial keeps its off-screen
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
