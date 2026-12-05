/**
 * TASK 147 — the frame shared by the three dock side panels (Selection Pane, Threaded
 * Comments, PivotTable Field List). Measured on the official (`.probe/t147-r12-*.json`,
 * live DOM dump): every panel is a `div.gc-designer-panel gc-designer-<pane> gc-designer-dock-panel`
 * inside the dv-stack, wrapping `div > div.gc-designer-resize-container >
 * div.gc-designer-panel-dialog-container gc-designer-panel-right-border`, whose FIRST child is the
 * close button (`panel-dialog-close-button-container > panel-dialog-close-button-image`, an icon
 * with NO text node) followed by the panel content. The close glyph is our own SVG.
 */
import React, { type FC } from 'react';
import { Button, theme, Typography } from 'antd';

/** The panel close glyph: two crossed strokes (our own vector, no text node — the official image div is empty). */
export const PanelCloseGlyph: FC = () => {
  return (
    <svg
      width="14"
      height="14"
      viewBox="0 0 14 14"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.2"
      aria-hidden="true"
    >
      <path d="M2.6 2.6l8.8 8.8M11.4 2.6 2.6 11.4" />
    </svg>
  );
};

interface PanelFrameProps {
  /** pane class between `gc-designer-panel` and `gc-designer-dock-panel`, e.g. `gc-designer-selection-pane`. */
  pane: string;
  closeLabel: string;
  onClose: () => void;
  /** extra inline style for the root (the pivot panel keeps the docked pane hidden with `display:none`). */
  style?: React.CSSProperties;
  children: React.ReactNode;
}

export const PanelFrame: FC<PanelFrameProps> = ({
  pane,
  closeLabel,
  onClose,
  style,
  children,
}) => {
  const { token } = theme.useToken();
  return (
    <div
      className={`gc-designer-panel ${pane} gc-designer-dock-panel`}
      style={{
        background: token.colorBgContainer,
        color: token.colorText,
        fontFamily: token.fontFamily,
        fontSize: token.fontSize,
        lineHeight: token.lineHeight,
        borderInlineStart: `${token.lineWidth}px solid ${token.colorBorderSecondary}`,
        ...style,
      }}
    >
      <div>
        <div className="gc-designer-resize-container">
          <div className="gc-designer-panel-dialog-container gc-designer-panel-right-border">
            <Button
              className="gc-designer-panel-dialog-close-button-container"
              type="text"
              style={{ top: token.paddingSM, right: token.paddingSM }}
              aria-label={closeLabel}
              title={closeLabel}
              icon={<PanelCloseGlyph />}
              onClick={onClose}
            />
            {children}
          </div>
        </div>
      </div>
    </div>
  );
};

/** The visible panel caption row (`panel-title > text`), used by the selection/comments panes. */
interface PanelTitleProps {
  children: React.ReactNode;
}

export const PanelTitle: FC<PanelTitleProps> = ({ children }) => {
  const { token } = theme.useToken();
  return (
    <div
      className="gc-designer-panel-title"
      style={{
        marginBottom: token.marginSM,
        paddingInlineEnd: token.controlHeight,
      }}
    >
      <Typography.Text
        className="gc-designer-text"
        strong
        ellipsis
        style={{ fontSize: token.fontSizeLG }}
      >
        {children}
      </Typography.Text>
    </div>
  );
};
