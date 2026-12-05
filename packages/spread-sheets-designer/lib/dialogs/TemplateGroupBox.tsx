import { Flex, theme } from 'antd';
import type { FC, ReactNode } from 'react';

interface TemplateGroupBoxProps {
  label: string;
  className: string;
  children: ReactNode;
}

/** A native fieldset preserves the named group semantics of dialog templates.
 * Ant Design supplies its spacing, border, typography and child layout. */
export const TemplateGroupBox: FC<TemplateGroupBoxProps> = ({
  label,
  className,
  children,
}) => {
  const { token } = theme.useToken();
  return (
    <fieldset
      className={className}
      style={{
        minWidth: 0,
        maxWidth: '100%',
        boxSizing: 'border-box',
        margin: 0,
        padding: token.paddingSM,
        border: `${token.lineWidth}px solid ${token.colorBorder}`,
        borderRadius: token.borderRadius,
        color: token.colorText,
      }}
    >
      <legend
        style={{
          paddingInline: token.paddingXXS,
          color: token.colorText,
          fontSize: token.fontSize,
        }}
      >
        {label}
      </legend>
      <Flex vertical gap="small" style={{ minWidth: 0 }}>
        {children}
      </Flex>
    </fieldset>
  );
};
