import type { FC } from 'react';
import type { BodyProps } from './data-dialog-props.ts';
import { Modal, Space, Button } from 'antd';
import { T } from './t.ts';
import { DV_ICONS, iconDataUrl } from './validation-highlight-icons.ts';

export const IconPicker: FC<BodyProps> = ({ data, update }) => {
  const color = String(data.highlightColor ?? 'red');
  return (
    <Modal
      open
      centered
      destroyOnHidden
      getContainer={false}
      title={T('selectIcon', 'Select Icon')}
      footer={null}
      keyboard={false}
      scrollLock={false}
      focusable={{ trap: false, focusTriggerAfterClose: false }}
      mask={{ closable: false }}
      closable={{ 'aria-label': 'Close' }}
      onCancel={() => update('iconPickerOpen', false)}
      zIndex={11001}
    >
      <Space wrap>
        <Button
          tabIndex={-1}
          data-dialog-default-enter
          title={T('default', 'Default')}
          aria-label={T('default', 'Default')}
          onClick={() => {
            update('highlightImage', '');
            update('iconPickerOpen', false);
          }}
        />
        {DV_ICONS.map((icon) => (
          <Button
            key={icon.name}
            tabIndex={-1}
            data-dialog-default-enter
            title={icon.name}
            aria-label={icon.name}
            onClick={() => {
              update('highlightImage', iconDataUrl(icon.path, color));
              update('iconPickerOpen', false);
            }}
          >
            <svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true">
              <path
                d={icon.path}
                fill="none"
                stroke={color}
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </Button>
        ))}
      </Space>
    </Modal>
  );
};
