import type { FC } from 'react';
import { Button, Input as AntInput } from 'antd';
import type { BorderState } from './border-tab-state.ts';
import { RadiusApplyIcon } from './RadiusApplyIcon.tsx';
import { T } from './t.ts';
import { fmt } from './format-labels.ts';
import { useFormatDialogContext } from './format-dialog-context.ts';

interface BorderRadiusGroupProps {
  state: BorderState;
  edit: (patch: Partial<BorderState>) => void;
}

export const BorderRadiusGroup: FC<BorderRadiusGroupProps> = ({ state, edit }) => {
  const { designer } = useFormatDialogContext();
  return (
      <fieldset className="gc-bd-radius-group"><legend>{T('radius', 'Radius')}</legend>
        <div className="gc-bd-radius-apply-label">{T('applyTo', 'Apply to')}</div>
        <div className="gc-bd-radius-apply">
          {(['none', 'all', 'outer'] as const).map((mode) => (
            <div key={mode} className="gc-bd-radius-item">
              <Button size="small" tabIndex={-1} data-dialog-focus-ignore data-dialog-default-enter aria-label={T(mode === 'none' ? 'none' : mode === 'all' ? 'all' : 'outer', mode === 'none' ? 'None' : mode === 'all' ? 'All' : 'Outer')} type={state.radiusMode === mode ? "primary" : "default"} aria-pressed={state.radiusMode === mode} className={`gc-bd-radius-button${state.radiusMode === mode ? ' checked' : ''}`} onClick={() => edit({ radiusMode: mode })}>
                <RadiusApplyIcon mode={mode} />
              </Button>
              <div className="gc-bd-radius-text">{T(mode === 'none' ? 'none' : mode === 'all' ? 'all' : 'outer', mode === 'none' ? 'None' : mode === 'all' ? 'All' : 'Outer')}</div>
            </div>
          ))}
        </div>
        <div className="gc-bd-radius-corner-label">{T('corner', 'Corner')}</div>
        <div className="gc-bd-corners">
          {([0, 1, 2, 3] as const).map((index) => (
            <div key={index} className={`gc-bd-corner gc-bd-corner-${index}`}>
              <span className={`gc-bd-corner-icon gc-bd-corner-icon-${index}`} />
              <span className="gc-bd-corner-editor">
                <AntInput size="small" className="gc-bd-corner-input" aria-label={T(['topLeftRadius', 'topRightRadius', 'bottomLeftRadius', 'bottomRightRadius'][index], `${['Top left', 'Top right', 'Bottom left', 'Bottom right'][index]} radius`)} value={state.corners[index]} onChange={(event) => {
                  const value = Math.max(0, Math.round(Number(event.target.value) || 0));
                  const corners = state.linked ? state.corners.map(() => value) : state.corners.map((c, i) => (i === index ? value : c));
                  edit({ corners, radiusTouched: true });
                }} />
                <span className="gc-bd-corner-spin">
                  <Button size="small" htmlType="button" aria-label={T('increase', 'Increase')} onClick={() => { const step = (v: number) => { const corners = state.linked ? state.corners.map(() => v + 1) : state.corners.map((c, i) => (i === index ? c + 1 : c)); edit({ corners }); }; step(state.corners[index]); }}><svg width="9" height="6" viewBox="0 0 9 6" aria-hidden="true"><path d="M4.5 0.5 8.5 5.5H0.5z" /></svg></Button>
                  <Button size="small" htmlType="button" aria-label={T('decrease', 'Decrease')} onClick={() => { const corners = state.linked ? state.corners.map((c) => Math.max(0, c - 1)) : state.corners.map((c, i) => (i === index ? Math.max(0, c - 1) : c)); edit({ corners }); }}><svg width="9" height="6" viewBox="0 0 9 6" aria-hidden="true"><path d="M4.5 5.5 0.5 0.5h8z" /></svg></Button>
                </span>
              </span>
            </div>
          ))}
        </div>
        <Button size="small" tabIndex={-1} data-dialog-focus-ignore data-dialog-default-enter aria-label={state.linked ? fmt(designer, 'unlinkRadius', 'Unlink corner radius values') : fmt(designer, 'linkRadius', 'Link corner radius values')} type={state.linked ? "primary" : "default"} aria-pressed={state.linked} className={`gc-bd-radius-link${state.linked ? ' checked' : ''}`} onClick={() => edit({ linked: !state.linked })}>
          <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true"><path d="M2 6h8M4.5 3.5H3a2 2 0 0 0 0 5h1.5M7.5 3.5H9a2 2 0 0 1 0 5H7.5" fill="none" stroke="currentColor" strokeWidth="1.1" /></svg>
        </Button>
      </fieldset>
  );
};
