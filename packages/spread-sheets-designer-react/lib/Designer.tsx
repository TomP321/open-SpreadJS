import { useContext, type CSSProperties, type FC, type ReactNode } from 'react';
import { ConfigProvider } from 'antd';
import type { Designer as DesignerComponent, IDesignerConfig } from '@mescius/spread-sheets-designer';
import { DesignerHost } from './DesignerHost.tsx';

/** Options for mounting a Designer and accessing its underlying control. */
export interface DesignerProp {
  /** Configuration passed to the control; a new defined value updates the existing instance. */
  config?: IDesignerConfig;
  /** CSS size and other styles for the host, overriding its default 100% width and height. */
  styleInfo?: CSSProperties;
  /** Initial workbook options forwarded when the control is constructed. */
  spreadOptions?: Record<string, unknown>;
  /** Receives the control after construction, before it is published to the context. */
  designerInitialized?: (designer: DesignerComponent) => void;
  children?: ReactNode;
  className?: string;
}

/**
 * Hosts a Designer control, applying configuration and effective Ant Design
 * ConfigProvider theme changes without recreating it.
 * Access the control through designerInitialized or useDesigner inside a DesignerProvider.
 * The control is destroyed when the host unmounts; spreadOptions are construction-only.
 * @example
 * <Designer styleInfo={{ height: 480 }} designerInitialized={designer => {
 *   designer.getWorkbook().getActiveSheet().setValue(0, 0, 'Ready');
 * }} />
 */
export const Designer: FC<DesignerProp> = (props) => {
  const { theme: consumerTheme } = useContext(ConfigProvider.ConfigContext);
  return <DesignerHost {...props} consumerTheme={consumerTheme} />;
};
