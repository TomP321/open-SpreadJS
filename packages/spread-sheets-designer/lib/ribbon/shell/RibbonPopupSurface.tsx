import { Flex, theme, type FlexProps } from 'antd';
import type { FC, Ref } from 'react';
import { useRibbonThemeStyle } from './useRibbonThemeStyle.ts';

interface RibbonPopupSurfaceProps extends FlexProps {
  hostRef: Ref<HTMLDivElement>;
}

/** Anchored surface shared by command lists and mixed galleries. */
export const RibbonPopupSurface: FC<RibbonPopupSurfaceProps> = ({
  hostRef,
  style,
  ...props
}) => {
  const { token } = theme.useToken();
  const surface = useRibbonThemeStyle();
  return (
    <Flex
      vertical
      ref={hostRef}
      {...props}
      style={{
        ...surface,
        position: 'absolute',
        background: token.colorBgElevated,
        border: `1px solid ${token.colorBorderSecondary}`,
        borderRadius: token.borderRadiusLG,
        boxShadow: token.boxShadowSecondary,
        padding: token.paddingXXS,
        ...style,
      }}
    />
  );
};
