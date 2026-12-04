import { useLayoutEffect, useRef, type CSSProperties, type FC, type ReactNode } from 'react';
import { Designer as DesignerComponent } from '@mescius/spread-sheets-designer';
import type { IDesignerConfig } from '@mescius/spread-sheets-designer';
import { useDesigner_private } from './hooks/useDesigner_private.ts';

/** Configuration and host properties of the Designer wrapper. */
export interface DesignerProp {
  config?: IDesignerConfig;
  styleInfo?: CSSProperties;
  spreadOptions?: Record<string, unknown>;
  designerInitialized?: (designer: DesignerComponent) => void;
  children?: ReactNode;
  className?: string;
}

/**
 * Hosts a Designer control, applying configuration changes without recreating it.
 * Access the control through designerInitialized or useDesigner inside a DesignerProvider.
 */
export const Designer: FC<DesignerProp> = ({ config, styleInfo, spreadOptions, designerInitialized, children, className }) => {
  const host = useRef<HTMLDivElement>(null);
  const instance = useRef<DesignerComponent | null>(null);
  const previousConfig = useRef<IDesignerConfig | undefined>(undefined);
  const publishDesigner = useDesigner_private();

  // STD-06 will replace this commit-phase lifecycle with callback refs.
  useLayoutEffect(() => () => {
    instance.current?.destroy();
    instance.current = null;
    publishDesigner?.(null);
  }, [publishDesigner]);
  useLayoutEffect(() => {
    if (!host.current) return;
    if (!instance.current) {
      const designer = new DesignerComponent(host.current, config, undefined, spreadOptions);
      instance.current = designer;
      try {
        designerInitialized?.(designer);
        publishDesigner?.(designer);
      } catch (error) {
        designer.destroy();
        instance.current = null;
        throw error;
      }
    } else if (previousConfig.current !== config && config) {
      instance.current.setConfig(config);
    }
    previousConfig.current = config;
  });

  return <div ref={host} className={className} style={{ width: '100%', height: '100%', ...styleInfo }}>{children}</div>;
};
