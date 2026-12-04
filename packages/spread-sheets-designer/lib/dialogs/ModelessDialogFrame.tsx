import { Button, Card, Flex, Typography, theme, type CardProps } from 'antd';
import type { FC, KeyboardEventHandler, PointerEventHandler, ReactNode, RefObject } from 'react';

interface ModelessDialogFrameProps extends Pick<CardProps, 'children'> {
  title: string;
  name: string;
  activeTab?: string;
  closeLabel: string;
  dialogRef: RefObject<HTMLDivElement | null>;
  onKeyDown: KeyboardEventHandler;
  onCancel: () => void;
  onPointerDown: PointerEventHandler<HTMLDivElement>;
  onPointerMove: PointerEventHandler<HTMLDivElement>;
  onPointerUp: PointerEventHandler<HTMLDivElement>;
  footer: ReactNode;
}

/** A floating, non-modal dialog: the workbook and outside focus remain available. */
export const ModelessDialogFrame: FC<ModelessDialogFrameProps> = ({
  title, name, activeTab, closeLabel, dialogRef, onKeyDown, onCancel,
  onPointerDown, onPointerMove, onPointerUp, footer, children,
}) => {
  const { token } = theme.useToken();
  // Modal always supplies modal semantics; a Card exposes a non-modal
  // dialog without a viewport-wide intercepting layer or focus management.
  return (
    <Card ref={dialogRef} className="gc-designer-modeless" role="dialog"
      aria-label={title} tabIndex={-1} data-template={name} data-active-tab={activeTab}
      onKeyDown={onKeyDown}
      style={{ boxShadow: token.boxShadowSecondary }}
      title={<Flex align="center" className="gc-dialog-drag-handle"
        onPointerDown={onPointerDown} onPointerMove={onPointerMove}
        onPointerUp={onPointerUp} onPointerCancel={onPointerUp}>
        <Typography.Text strong className="gc-modeless-title" title={title}>{title}</Typography.Text>
      </Flex>}
      extra={<Button type="text" aria-label={closeLabel} onClick={onCancel}>×</Button>}
    >
      <div className="gc-designer-dialog gc-dialog-template-body" data-template={name} data-active-tab={activeTab}>
        {children}
      </div>
      {footer}
    </Card>
  );
};
