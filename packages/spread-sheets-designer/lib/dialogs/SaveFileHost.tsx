import { Button, Flex, Input, Modal, Select, Typography } from 'antd';
import { useCallback, useRef, useState, type FC } from 'react';
import type { DesignerApi as Designer } from '../designer-api.ts';
import { resolveText } from '../resolve.ts';
import { SAVE_FILE_TYPES } from './save-file-types.ts';

interface SaveFileHostProps {
  designer: Designer;
}

export const SaveFileHost: FC<SaveFileHostProps> = ({ designer }) => {
  const request = designer.saveFileDialog!;
  const options = SAVE_FILE_TYPES[request.kind];
  const [draft, setDraft] = useState(() => ({
    request,
    name: '',
    ext: options[0].ext,
  }));
  // A new request can replace an open dialog in the same React batch; reset
  // the form explicitly rather than forcing a remount with a React key.
  if (draft.request !== request)
    setDraft({ request, name: '', ext: options[0].ext });
  const cleanup = useRef<(() => void) | null>(null);
  const [previousFocus] = useState(() => document.activeElement);
  const handleConfirm = useCallback(() => {
    designer.closeSaveFileDialog({
      fileName: draft.name.trim(),
      excelFileType: draft.ext,
    });
  }, [designer, draft]);
  const handleCancel = () => designer.closeSaveFileDialog(null);
  const handleName = (value: string) =>
    setDraft((current) => ({ ...current, name: value }));
  const handleType = (value: string) =>
    setDraft((current) => ({ ...current, ext: value }));

  const bindFocus = useCallback(
    (element: HTMLDivElement | null) => {
      if (element) element.querySelector('button')?.focus();
      else if (
        previousFocus instanceof HTMLElement &&
        previousFocus.isConnected
      )
        previousFocus.focus();
      // Re-focus OK when the request changes, not on ordinary form edits.
    },
    [previousFocus, request],
  );
  // React 18 supports null-ref cleanup; editing changes the listener's
  // captured form values without moving focus.
  const bindKeyboard = useCallback(
    (element: HTMLDivElement | null) => {
      cleanup.current?.();
      cleanup.current = null;
      if (!element) return;
      const handleKey = (event: KeyboardEvent) => {
        if (event.key === 'Escape') {
          event.preventDefault();
          event.stopPropagation();
          designer.closeSaveFileDialog(null);
        } else if (
          event.key === 'Enter' &&
          !(
            event.target instanceof Element &&
            event.target.closest('[role="combobox"]')
          )
        ) {
          event.preventDefault();
          event.stopPropagation();
          handleConfirm();
        }
      };
      document.addEventListener('keydown', handleKey, true);
      cleanup.current = () =>
        document.removeEventListener('keydown', handleKey, true);
    },
    [designer, handleConfirm],
  );
  const text = (key: string, fallback: string) =>
    resolveText(`\${res.${key}}`, designer.resources) || fallback;
  return (
    <Modal
      open
      centered
      destroyOnHidden
      title={text('saveFileTitle', 'Save File')}
      keyboard={false}
      scrollLock={false}
      closable={{ 'aria-label': text('close', 'Close') }}
      mask={{ closable: true }}
      onCancel={handleCancel}
      // Keep above the existing backstage layer (9000) until it too uses antd.
      zIndex={11000}
      footer={
        <Flex ref={bindFocus} justify="end" gap="small" wrap>
          <Button type="primary" autoFocus onClick={handleConfirm}>
            {text('ok', 'OK')}
          </Button>
          <Button onClick={handleCancel}>{text('cancel', 'Cancel')}</Button>
        </Flex>
      }
    >
      <Flex ref={bindKeyboard} vertical gap="middle">
        <Typography.Text>{text('fileNameColon', 'File Name:')}</Typography.Text>
        <Input
          aria-label="File Name:"
          value={draft.name}
          onChange={(event) => handleName(event.target.value)}
          suffix={`.${draft.ext}`}
        />
        {options.length > 1 && (
          <>
            <Typography.Text>
              {text('fileTypeColon', 'File Type:')}
            </Typography.Text>
            <Select<string>
              aria-label="File Type:"
              virtual={false}
              value={draft.ext}
              onChange={handleType}
              options={options.map((entry) => ({
                value: entry.ext,
                label: text(entry.key, entry.fallback),
              }))}
            />
          </>
        )}
      </Flex>
    </Modal>
  );
};
