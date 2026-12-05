import { Button, Card, Flex, Typography, theme, type CardProps } from 'antd';
import { DialogCloseIcon } from './DialogCloseIcon.tsx';
import { dialogFrameSize } from './dialog-frame-sizes.ts';
import { useDialogBrandStyle } from './useDialogBrand.ts';
import { useDialogSurfaceStyle } from './useDialogSurfaceStyle.ts';
import {
  useCallback,
  type FC,
  type KeyboardEventHandler,
  type PointerEventHandler,
  type ReactNode,
  type RefObject,
} from 'react';

interface ModelessDialogFrameProps extends Pick<CardProps, 'children'> {
  title: string;
  name: string;
  activeTab?: string;
  closeLabel: string;
  dialogRef: RefObject<HTMLDivElement | null>;
  onDialogRoot?: (root: HTMLDivElement | null) => void;
  onKeyDown: KeyboardEventHandler;
  onCancel: () => void;
  onPointerDown: PointerEventHandler<HTMLDivElement>;
  onPointerMove: PointerEventHandler<HTMLDivElement>;
  onPointerUp: PointerEventHandler<HTMLDivElement>;
  footer: ReactNode;
}

/** A floating, non-modal dialog: the workbook and outside focus remain available. */
export const ModelessDialogFrame: FC<ModelessDialogFrameProps> = ({
  title,
  name,
  activeTab,
  closeLabel,
  dialogRef,
  onDialogRoot,
  onKeyDown,
  onCancel,
  onPointerDown,
  onPointerMove,
  onPointerUp,
  footer,
  children,
}) => {
  const { token } = theme.useToken();
  const surfaceStyle = useDialogSurfaceStyle();
  const frameSize = dialogFrameSize(name, activeTab);
  const brandStyle = useDialogBrandStyle();
  const bindDialog = useCallback(
    (element: HTMLDivElement | null) => {
      dialogRef.current = element;
      onDialogRoot?.(element);
    },
    [dialogRef, onDialogRoot],
  );
  // Modal always supplies modal semantics; a Card exposes a non-modal
  // dialog without a viewport-wide intercepting layer or focus management.
  return (
    <Card
      ref={bindDialog}
      className={`gc-designer-modeless gc-designer-dialog${frameSize ? ' gc-dialog-sized' : ''}`}
      role="dialog"
      classNames={{
        header: 'gc-designer-dialog-header',
        title: 'gc-designer-dialog-title',
        extra: 'gc-designer-dialog-close-host',
        body: 'gc-designer-dialog-card-body',
      }}
      aria-label={title}
      tabIndex={-1}
      data-template={name}
      data-active-tab={activeTab}
      onKeyDown={onKeyDown}
      style={{
        ...brandStyle,
        width: frameSize?.[0],
        height: frameSize?.[1],
        maxWidth: `calc(100vw - ${token.margin * 2}px)`,
        maxHeight: `calc(100dvh - ${token.margin * 2}px)`,
      }}
      title={
        <Flex
          align="center"
          className="gc-dialog-drag-handle"
          style={{ minWidth: 0 }}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerUp}
        >
          <Typography.Text
            strong
            className="gc-modeless-title"
            ellipsis={{ tooltip: title }}
          >
            {title}
          </Typography.Text>
        </Flex>
      }
      extra={
        <Button
          type="text"
          className="gc-designer-dialog-close-button"
          aria-label={closeLabel}
          onClick={onCancel}
          icon={<DialogCloseIcon />}
        />
      }
    >
      <div
        className="gc-dialog-surface gc-dialog-template-body gc-dialog-token-surface"
        style={surfaceStyle}
        data-template={name}
        data-active-tab={activeTab}
      >
        {children}
      </div>
      {footer}
    </Card>
  );
};
