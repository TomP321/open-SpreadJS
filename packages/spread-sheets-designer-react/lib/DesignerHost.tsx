import { useCallback, useLayoutEffect, useRef, type FC } from 'react';
import { Designer as DesignerComponent } from '@mescius/spread-sheets-designer';
import type { DesignerConfigProviderTheme } from '@mescius/spread-sheets-designer';
import type { DesignerProp } from './Designer.tsx';
import { useDesigner_private } from './hooks/useDesigner_private.ts';
import { sameConsumerTheme } from './same-consumer-theme.ts';

interface DesignerHostProps extends DesignerProp {
  consumerTheme?: DesignerConfigProviderTheme;
}

// Shared lifecycle for the npm host and the standalone script-tag entry.
export const DesignerHost: FC<DesignerHostProps> = (props) => {
  const { config, styleInfo, children, className, consumerTheme } = props;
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
    const { config, spreadOptions, designerInitialized, consumerTheme } = committedProps.current;
    const designer = new DesignerComponent(host, config, undefined, spreadOptions);
    instance.current = designer;
    try {
      applyConsumerTheme(designer, consumerTheme);
      designerInitialized?.(designer);
      publishDesigner?.(designer);
    } catch (error) {
      designer.destroy();
      instance.current = null;
      throw error;
    }
  }, [publishDesigner]);

  // STD-06 / B6 exception: sync changed config and theme before paint, only after commit.
  // Replacing the host ref on each update would recreate the Designer; changing
  // either in render would leak updates from discarded React renders.
  useLayoutEffect(() => {
    const previous = committedProps.current;
    committedProps.current = props;
    if (instance.current && previous.config !== config && config) {
      instance.current.setConfig(config);
    }
    if (instance.current && !sameConsumerTheme(previous.consumerTheme, consumerTheme)) {
      applyConsumerTheme(instance.current, consumerTheme);
    }
  });

  return <div ref={handleHost} className={className} style={{ width: '100%', height: '100%', ...styleInfo }}>{children}</div>;
};

// Earlier compatible Designer peers only expose the original theme bridge.
function applyConsumerTheme(designer: DesignerComponent, theme?: DesignerConfigProviderTheme): void {
  if (typeof designer.setConsumerConfigProviderTheme === 'function') designer.setConsumerConfigProviderTheme(theme);
  else designer.setConfigProviderTheme(theme);
}
