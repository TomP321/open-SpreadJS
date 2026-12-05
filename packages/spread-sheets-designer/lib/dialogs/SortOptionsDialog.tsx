import { Button, Flex, Modal } from 'antd';
import type { FC } from 'react';
import type { BodyProps } from './DataDialogs.tsx';
import { CustomRadioGroup } from './custom-widgets.tsx';
import { TemplateRadio } from './TemplateRadio.tsx';
import { TemplateGroupBox } from './TemplateGroupBox.tsx';
import { T } from './t.ts';

export const SortOptionsDialog: FC<Pick<BodyProps, 'data' | 'update'>> = ({
  data,
  update,
}) => {
  const close = () => update('optionsOpen', false);
  return (
    <Modal
      open
      centered
      destroyOnHidden
      getContainer={false}
      title={T('sortOptions', 'Sort Options')}
      keyboard={false}
      scrollLock={false}
      focusable={{ trap: false, focusTriggerAfterClose: false }}
      mask={{ closable: false }}
      closable={{ 'aria-label': 'Close' }}
      onCancel={close}
      zIndex={11001}
      footer={
        <Flex data-dialog-footer wrap justify="end" gap="small">
          <Button type="primary" data-dialog-primary onClick={close}>
            OK
          </Button>
          <Button onClick={close}>{T('cancel', 'Cancel')}</Button>
        </Flex>
      }
    >
      <TemplateGroupBox
        className="gc-sort-orientation"
        label={T('orientation', 'Orientation')}
      >
        <CustomRadioGroup name="gc-sort-orientation">
          <Flex vertical gap="small">
            <TemplateRadio
              label={T('sortTopToBottom', 'Sort top to bottom')}
              checked={data.byRows !== false}
              onSelect={() => update('byRows', true)}
            />
            <TemplateRadio
              label={T('sortLeftToRight', 'Sort left to right')}
              checked={data.byRows === false}
              onSelect={() => update('byRows', false)}
            />
          </Flex>
        </CustomRadioGroup>
      </TemplateGroupBox>
    </Modal>
  );
};
