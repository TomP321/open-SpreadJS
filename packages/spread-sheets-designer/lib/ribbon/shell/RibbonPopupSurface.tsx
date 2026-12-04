import { Flex, theme, type FlexProps } from 'antd';
import type { FC, Ref } from 'react';

interface RibbonPopupSurfaceProps extends FlexProps {
  hostRef: Ref<HTMLDivElement>;
}

/** Anchored surface shared by command lists and mixed galleries. */
export const RibbonPopupSurface: FC<RibbonPopupSurfaceProps> = ({ hostRef, style, ...props }) => {
  const { token } = theme.useToken();
  return (
    <Flex vertical ref={hostRef} {...props}
      style={{
        position: 'absolute', background: token.colorBgElevated, color: token.colorText,
        fontFamily: token.fontFamily, fontSize: token.fontSize,
        border: `1px solid ${token.colorBorderSecondary}`, borderRadius: token.borderRadiusLG,
        boxShadow: token.boxShadowSecondary, padding: token.paddingXXS, ...style,
      }} />
  );
};
