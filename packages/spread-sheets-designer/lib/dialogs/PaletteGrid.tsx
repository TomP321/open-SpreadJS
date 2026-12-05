import React, { type FC } from 'react';
import { Button } from 'antd';
import type { GCRoot } from '../core-internals.ts';
import { useDialogSurfaceStyle } from './useDialogSurfaceStyle.ts';
import { T } from './t.ts';
import { PALETTE_ROWS, paletteColor } from './palette-colors.ts';

export interface PaletteGridProps {
  gc: GCRoot;
  onPick: (name: string) => void;
  onNoColor?: () => void;
  onMoreColors?: () => void;
}

export const PaletteGrid: FC<PaletteGridProps> = ({
  gc,
  onPick,
  onNoColor,
  onMoreColors,
}) => {
  const surfaceStyle = useDialogSurfaceStyle();
  return (
    <div
      className="gc-num-palette"
      style={surfaceStyle}
      role="listbox"
      aria-label={T('color2', 'Color:')}
    >
      {/* TASK 149 (probe-official20/21, ex/fc-border color-nocolor): the trial's color dropdown groups
       * its swatches under "Theme Colors" / "Standard Colors" captions and ends with a "No Color"
       * button and a "More Colors..." button (font and border pickers verified). */}
      <div className="gc-num-palette-group">
        {T('themeColors', 'Theme Colors')}
      </div>
      {PALETTE_ROWS.map((row, rowIndex) => (
        <React.Fragment key={rowIndex}>
          {rowIndex === 1 || rowIndex === PALETTE_ROWS.length - 1 ? (
            <div className="gc-num-palette-space" />
          ) : null}
          {rowIndex === PALETTE_ROWS.length - 1 ? (
            <div className="gc-num-palette-group">
              {T('standardColors', 'Standard Colors')}
            </div>
          ) : null}
          <div className="gc-num-palette-row">
            {row.map((name) => (
              <div
                key={name}
                role="option"
                aria-label={name}
                title={name}
                className="gc-num-palette-swatch"
                style={{ background: paletteColor(gc, name) }}
                onClick={() => onPick(name)}
              />
            ))}
          </div>
        </React.Fragment>
      ))}
      {onNoColor && <div className="gc-num-palette-space" />}
      {onNoColor && (
        <Button
          size="small"
          tabIndex={0}
          data-dialog-default-enter
          aria-label={T('noColor', 'No Color')}
          className="gc-num-dd-nocolor"
          onClick={onNoColor}
        >
          <span className="gc-num-dd-nocolor-icon" aria-hidden="true" />
          {T('noColor', 'No Color')}
        </Button>
      )}
      {onMoreColors && (
        <Button
          size="small"
          tabIndex={0}
          data-dialog-default-enter
          aria-label={T('moreColors', 'More Colors...')}
          className="gc-num-dd-morecolors"
          onClick={onMoreColors}
        >
          <svg
            className="gc-num-dd-morecolors-icon"
            width="14"
            height="14"
            viewBox="0 0 14 14"
            aria-hidden="true"
          >
            <circle cx="7" cy="7" r="7" fill="#ffca00" />
            <circle cx="2.5" cy="3.2" r="0.8" fill="#b5ba84" />
            <circle cx="3.3" cy="4.2" r="0.8" fill="#bbbb7d" />
            <circle cx="5" cy="2.8" r="1.2" fill="#3a81ca" />
            <circle cx="8.8" cy="2.9" r="1.25" fill="#4abb72" />
            <circle cx="9.6" cy="4" r="0.9" fill="#c1d05e" />
            <circle cx="2.9" cy="5.9" r="1.25" fill="#fa7947" />
          </svg>
          {T('moreColors', 'More Colors...')}
        </Button>
      )}
    </div>
  );
};
