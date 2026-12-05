import { Flex, theme } from 'antd';
import type { CSSProperties, FC, PropsWithChildren, Ref } from 'react';
import { useDialogSurfaceStyle } from './dialogs/useDialogSurfaceStyle.ts';

interface DesignerShellStyle extends CSSProperties {
  '--designer-font': string;
  '--designer-font-size': string;
}

/** Scope the consumer's typography and layout surface to the React shell.
 * The workbook canvas and legacy imperative host own separate theme state. */
export const DesignerShellSurface: FC<
  PropsWithChildren<{ shellRef?: Ref<HTMLDivElement> }>
> = ({ children, shellRef }) => {
  const { token } = theme.useToken();
  const surface = useDialogSurfaceStyle();
  const style: DesignerShellStyle = {
    ...surface,
    '--designer-font': token.fontFamily,
    '--designer-font-size': `${token.fontSize}px`,
    fontFamily: token.fontFamily,
    fontSize: token.fontSize,
    color: token.colorText,
    background: token.colorBgLayout,
  };
  return (
    <Flex
      ref={shellRef}
      vertical
      className="gc-designer-panel-container-vertical gc-designer-host"
      role="main"
      style={style}
    >
      {children}
    </Flex>
  );
};
