import { useCallback, useLayoutEffect, useRef, type CSSProperties, type FC, type ReactNode } from 'react';
import { Designer as DesignerComponent } from '@mescius/spread-sheets-designer';
import type { IDesignerConfig } from '@mescius/spread-sheets-designer';
import { useDesigner_private } from './hooks/useDesigner_private.ts';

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
 * Hosts a Designer control, applying configuration changes without recreating it.
 * Access the control through designerInitialized or useDesigner inside a DesignerProvider.
 * The control is destroyed when the host unmounts; spreadOptions are construction-only.
 * @example
 * <Designer styleInfo={{ height: 480 }} designerInitialized={designer => {
 *   designer.getWorkbook().getActiveSheet().setValue(0, 0, 'Ready');
 * }} />
 */
export const Designer: FC<DesignerProp> = (props) => {
  const { config, styleInfo, children, className } = props;
  const instance = useRef<DesignerComponent | null>(null);
  const committedProps = useRef(props);
  const publishDesigner = useDesigner_private();

  // Use the null callback for cleanup on both React 18 and React 19.
  const handleHost = useCallback((host: HTMLDivElement | null) => {
    if (host === null) {
      instance.current?.destroy();
      instance.current = null;
      publishDesigner?.(null);
      return;
    }
    const { config, spreadOptions, designerInitialized } = committedProps.current;
    const designer = new DesignerComponent(host, config, undefined, spreadOptions);
    instance.current = designer;
    try {
      designerInitialized?.(designer);
      publishDesigner?.(designer);
    } catch (error) {
      designer.destroy();
      instance.current = null;
      throw error;
    }
  }, [publishDesigner]);

  // STD-06 / B6 exception: sync changed config before paint, only after commit.
  // Replacing the host ref on each update would recreate the Designer; changing
  // its config in render would leak updates from discarded React renders.
  useLayoutEffect(() => {
    const previousConfig = committedProps.current.config;
    committedProps.current = props;
    if (instance.current && previousConfig !== config && config) {
      instance.current.setConfig(config);
    }
  });

  return <div ref={handleHost} className={className} style={{ width: '100%', height: '100%', ...styleInfo }}>{children}</div>;
};
