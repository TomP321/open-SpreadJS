import { Flex, theme } from 'antd';
import type { FC, ReactNode } from 'react';

interface SettingsGroupProps {
  title: string;
  bordered?: boolean;
  wide?: boolean;
  children: ReactNode;
}

/** Keep the named native group while letting its columns reflow with the theme. */
export const SettingsGroup: FC<SettingsGroupProps> = ({
  title,
  bordered,
  wide,
  children,
}) => {
  const { token } = theme.useToken();
  return (
    <fieldset
      className={`gc-setting-group${wide ? ' gc-setting-group-wide' : ''}${bordered ? ' gc-setting-group-bordered' : ''}`}
      style={{
        border: bordered
          ? `${token.lineWidth}px solid ${token.colorBorder}`
          : 0,
        borderRadius: token.borderRadius,
        padding: bordered ? token.paddingSM : 0,
      }}
    >
      <legend
        style={{
          color: token.colorText,
          fontSize: token.fontSize,
          paddingInline: bordered ? token.paddingXXS : 0,
          marginBottom: token.marginXS,
          width: bordered ? undefined : '100%',
          borderBottom: bordered
            ? undefined
            : `${token.lineWidth}px solid ${token.colorBorderSecondary}`,
        }}
      >
        {title}
      </legend>
      <Flex vertical gap="small" style={{ minWidth: 0 }}>
        {children}
      </Flex>
    </fieldset>
  );
};
