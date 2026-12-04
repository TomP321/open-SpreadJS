import { Button, Modal } from 'antd';
import type { FC } from 'react';
import type { BodyProps } from './DataDialogs.tsx';
import { CustomRadioGroup } from './custom-widgets.tsx';
import { TemplateRadio } from './TemplateRadio.tsx';
import { T } from './t.ts';

export const SortOptionsDialog: FC<Pick<BodyProps, 'data' | 'update'>> = ({ data, update }) => {
  const close = () => update('optionsOpen', false);
  return <Modal open centered destroyOnHidden getContainer={false} title={T('sortOptions', 'Sort Options')}
    keyboard={false} scrollLock={false} focusable={{ trap: false, focusTriggerAfterClose: false }}
    mask={{ closable: false }} closable={{ 'aria-label': 'Close' }} onCancel={close} zIndex={11001}
    footer={<div data-dialog-footer>
      <Button type="primary" data-dialog-primary onClick={close}>OK</Button>
      <Button onClick={close}>{T('cancel', 'Cancel')}</Button>
    </div>}>
    <fieldset className="gc-dialog-groupbox">
      <legend>{T('orientation', 'Orientation')}</legend>
      <CustomRadioGroup name="gc-sort-orientation">
        <TemplateRadio label={T('sortTopToBottom', 'Sort top to bottom')} checked={data.byRows !== false} onSelect={() => update('byRows', true)} />
        <TemplateRadio label={T('sortLeftToRight', 'Sort left to right')} checked={data.byRows === false} onSelect={() => update('byRows', false)} />
      </CustomRadioGroup>
    </fieldset>
  </Modal>;
};
