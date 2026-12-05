import type { FC, ReactNode } from 'react';
import { Button } from 'antd';
import { T } from './t.ts';
import { at } from './at.ts';

/* Toolbar icons are drawn here (table grid with a highlighted cell, eraser, triangles). */
const GRID = (
  <>
    <rect
      x="1.5"
      y="3.5"
      width="13"
      height="10"
      fill="none"
      stroke="#6b6b6b"
      strokeWidth="1.4"
    />
    <path
      d="M5.5 3.5v10M10.5 3.5v10M1.5 8.5h13"
      stroke="#b9b9b9"
      strokeWidth="1"
    />
    <rect
      x="5.8"
      y="5.8"
      width="4.4"
      height="4.4"
      fill="#ffefbf"
      stroke="#ffc800"
      strokeWidth="1.2"
    />
  </>
);
const ADD_ICON = (
  <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
    {GRID}
  </svg>
);
const DELETE_ICON = (
  <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
    {GRID}
    <path d="M10.6 11.2 12.7 9l2 2-2.1 2.3z" fill="#f2918a" />
    <path d="M10.2 11.6l2.1 2.1-1.3 1.2-2-1.9z" fill="#f2918a" opacity=".85" />
  </svg>
);
const UP_ICON = (
  <svg width="12" height="8" viewBox="0 0 12 8" aria-hidden="true">
    <path d="M0 8 6 0l6 8z" fill="#696969" />
  </svg>
);
const DOWN_ICON = (
  <svg width="12" height="8" viewBox="0 0 12 8" aria-hidden="true">
    <path d="M0 0h12L6 8z" fill="#696969" />
  </svg>
);

interface ToolbarProps {
  hasButton: boolean;
  onAdd: () => void;
  onDelete: () => void;
  onMove: (offset: number) => void;
}
interface ToolButtonProps {
  left: number;
  width: number;
  className?: string;
  label?: string;
  icon: ReactNode;
  text?: string;
  onClick: () => void;
  enterDefault?: boolean;
}

const ToolButton: FC<ToolButtonProps> = ({
  left,
  width,
  className,
  label,
  icon,
  text,
  onClick,
  enterDefault,
}) => (
  <Button
    size="small"
    className={`gc-cb-tool ${className ?? ''}`}
    style={at(left, 5, width, 26)}
    aria-label={label}
    tabIndex={enterDefault ? 0 : undefined}
    data-dialog-default-enter={enterDefault || undefined}
    onClick={onClick}
  >
    <span className="gc-cb-tool-icon">{icon}</span>
    {text}
  </Button>
);

export const CellButtonToolbar: FC<ToolbarProps> = ({
  hasButton,
  onAdd,
  onDelete,
  onMove,
}) => {
  const dim = hasButton ? '' : ' disable';
  return (
    <>
      <ToolButton
        left={0}
        width={57.4}
        className="gc-format-button-add"
        icon={ADD_ICON}
        text={T('add', 'Add')}
        onClick={onAdd}
        enterDefault
      />
      {/* TASK 146 (format-cells tab "Cell Button" disabled Delete/Move): the trial keeps these
       * toolbar buttons plain enabled <button>s (dimming is styling only); the click is a no-op without a button. */}
      <ToolButton
        left={62.4}
        width={70.7}
        className={`gc-format-button-delete${dim}`}
        icon={DELETE_ICON}
        text={T('delete', 'Delete')}
        onClick={onDelete}
      />
      <ToolButton
        left={138}
        width={28}
        className={dim}
        label={T('moveUp', 'Move Up')}
        icon={UP_ICON}
        onClick={() => onMove(-1)}
      />
      <ToolButton
        left={171}
        width={28}
        className={dim}
        label={T('moveDown', 'Move Down')}
        icon={DOWN_ICON}
        onClick={() => onMove(1)}
      />
    </>
  );
};
