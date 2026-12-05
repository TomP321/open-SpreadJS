import { Button, Dropdown, Flex, Typography, theme } from 'antd';
import type { FC, ReactNode } from 'react';
import { useDesigner } from '../store.ts';

interface SettingSelectProps {
  icon: ReactNode;
  text: string;
  sub?: string;
  items: { key: string; text: string; sub?: string }[];
  value: string;
  onChange: (key: string) => void;
}

export const SettingSelect: FC<SettingSelectProps> = ({
  icon,
  text,
  sub,
  items,
  value,
  onChange,
}) => {
  const d = useDesigner();
  const { token } = theme.useToken();
  const selected = items.find((item) => item.key === value);
  const options = items.map((item) => ({
    key: item.key,
    role: 'menuitemradio',
    'aria-checked': item.key === value,
    label: (
      <Flex vertical>
        <Typography.Text>{item.text}</Typography.Text>
        {item.sub && (
          <Typography.Text type="secondary">{item.sub}</Typography.Text>
        )}
      </Flex>
    ),
  }));
  return (
    <Dropdown
      trigger={['click']}
      placement="bottomLeft"
      getPopupContainer={(trigger) =>
        trigger.closest<HTMLElement>('.gc-designer-backstage') ?? d.host
      }
      menu={{
        items: options,
        selectable: true,
        selectedKeys: [value],
        onClick: (event) => onChange(event.key),
      }}
    >
      <Button
        className="gc-designer-backstage-setting"
        aria-haspopup="menu"
        icon={icon}
        style={{ paddingBlock: token.paddingXS }}
      >
        <Flex
          className="gc-designer-backstage-setting-text"
          vertical
          align="start"
        >
          <Typography.Text ellipsis>{text}</Typography.Text>
          {(sub ?? selected?.sub) !== undefined && (
            <Typography.Text
              className="gc-designer-backstage-setting-sub"
              ellipsis
            >
              {sub ?? selected?.sub}
            </Typography.Text>
          )}
        </Flex>
        <span
          className="gc-designer-backstage-setting-caret"
          aria-hidden="true"
        />
      </Button>
    </Dropdown>
  );
};
