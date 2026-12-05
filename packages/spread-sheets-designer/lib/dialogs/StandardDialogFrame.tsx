import { Flex, Modal, Typography, theme, type ModalProps } from 'antd';
import {
  useCallback,
  useId,
  type FC,
  type KeyboardEventHandler,
  type PointerEventHandler,
  type RefObject,
} from 'react';
import { useDialogSurfaceStyle } from './useDialogSurfaceStyle.ts';
import { focusDialogBody } from './focus-dialog-body.ts';
import { compactTemplateWidths } from './compact-template-widths.ts';
import { DialogCloseIcon } from './DialogCloseIcon.tsx';
import { dialogFrameSize } from './dialog-frame-sizes.ts';
import { useDialogBrandStyle } from './useDialogBrand.ts';

interface StandardDialogFrameProps extends Pick<
  ModalProps,
  'footer' | 'children' | 'onCancel'
> {
  title: string;
  name: string;
  activeTab?: string;
  closeLabel: string;
  dialogRef: RefObject<HTMLDivElement | null>;
  onDialogRoot?: (root: HTMLDivElement | null) => void;
  onKeyDown: KeyboardEventHandler;
  onPointerDown: PointerEventHandler<HTMLDivElement>;
  onPointerMove: PointerEventHandler<HTMLDivElement>;
  onPointerUp: PointerEventHandler<HTMLDivElement>;
}

/** Standard modal shell; only the as-yet-unmigrated template body retains legacy styling. */
export const StandardDialogFrame: FC<StandardDialogFrameProps> = ({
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
  const titleId = useId();
  const surfaceStyle = useDialogSurfaceStyle();
  const { token } = theme.useToken();
  const compactWidth = compactTemplateWidths.get(name);
  const compatClass =
    name === 'insertPivotTableDialogTemplate' ? ' gc-insert-pivot-dialog' : '';
  const frameSize = dialogFrameSize(name, activeTab);
  const brandStyle = useDialogBrandStyle();
  const bindDialog = useCallback(
    (element: HTMLDivElement | null) => {
      const dialog = element?.closest<HTMLDivElement>('[role="dialog"]');
      dialogRef.current = dialog ?? null;
      if (!dialog) {
        onDialogRoot?.(null);
        return;
      }
      dialog.dataset.template = name;
      // The reference names its dialog frame with `aria-label` (the migrated frame only had `aria-labelledby`).
      dialog.setAttribute('aria-label', title);
      // Keep references local to this instance, including when the UI library
      // supplies the same generated title id for multiple mounted dialogs in tests.
      const labelledBy = dialog.getAttribute('aria-labelledby');
      const label = Array.from(dialog.querySelectorAll('[id]')).find(
        (element) => element.id === labelledBy,
      );
      if (label) {
        label.id = titleId;
        dialog.setAttribute('aria-labelledby', titleId);
      }
      onDialogRoot?.(dialog);
    },
    [dialogRef, name, title, titleId, onDialogRoot],
  );
  const focusBody = () => {
    const root = dialogRef.current;
    if (
      root &&
      (!root.contains(document.activeElement) ||
        document.activeElement === root)
    ) {
      focusDialogBody(root, name);
    }
  };

  return (
    <Modal
      open
      centered
      destroyOnHidden
      getContainer={false}
      width={frameSize?.[0] ?? 'fit-content'}
      className={`gc-designer-modal gc-designer-dialog${frameSize ? ' gc-dialog-sized' : ''}`}
      style={{
        maxWidth: `calc(100vw - ${token.margin * 2}px)`,
        height: frameSize?.[1],
        ...brandStyle,
      }}
      classNames={{
        mask: 'gc-designer-modal-mask gc-designer-dialog-overlay',
        header: 'gc-designer-dialog-header',
        title: 'gc-designer-dialog-title',
        footer: 'gc-designer-dialog-footer',
        close: 'gc-designer-dialog-close-button',
      }}
      title={
        <Flex
          className="gc-dialog-drag-handle"
          style={{ minWidth: 0 }}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerUp}
        >
          <Typography.Text strong ellipsis={{ tooltip: title }}>
            {title}
          </Typography.Text>
        </Flex>
      }
      keyboard={false}
      scrollLock={false}
      focusable={{ trap: false, focusTriggerAfterClose: false }}
      mask={{ closable: false }}
      closable={{ 'aria-label': closeLabel, closeIcon: <DialogCloseIcon /> }}
      onCancel={onCancel}
      afterOpenChange={(open) => {
        if (open) focusBody();
      }}
      modalRender={(node) => (
        <div ref={bindDialog} onKeyDown={onKeyDown}>
          {node}
        </div>
      )}
      // Keep the previous standard-dialog layer until the mixed stack is migrated.
      zIndex={2000}
      footer={footer || null}
    >
      <div
        className={`gc-dialog-surface gc-dialog-template-body gc-dialog-token-surface${compactWidth ? ' gc-dialog-compact-flow' : ''}${compatClass}`}
        style={
          compactWidth
            ? {
                ...surfaceStyle,
                width: token.controlHeight * compactWidth,
                height: 'auto',
                maxHeight: '60vh',
              }
            : surfaceStyle
        }
        data-template={name}
        data-active-tab={activeTab}
      >
        {children}
      </div>
    </Modal>
  );
};
