import { useCallback, useLayoutEffect, useRef, type FC } from 'react';
import { Designer as DesignerComponent } from '@mescius/spread-sheets-designer';
import type { DesignerConfigProviderTheme } from '@mescius/spread-sheets-designer';
import type { DesignerProp } from './Designer.tsx';
import { useDesigner_private } from './hooks/useDesigner_private.ts';
import { sameConsumerTheme } from './same-consumer-theme.ts';

interface DesignerHostProps extends DesignerProp {
  consumerTheme?: DesignerConfigProviderTheme;
}

// Ciclo di vita condiviso tra host npm ed entry standalone per script tag.
export const DesignerHost: FC<DesignerHostProps> = (props) => {
  const { config, styleInfo, children, className, consumerTheme } = props;
  const instance = useRef<DesignerComponent | null>(null);
  const committedProps = useRef(props);
  const publishDesigner = useDesigner_private();

  // Usa la callback con null per il cleanup sia in React 18 sia in React 19.
  const handleHost = useCallback(
    (host: HTMLDivElement | null) => {
      if (host === null) {
        instance.current?.destroy();
        instance.current = null;
        publishDesigner?.(null);
        return;
      }
      const { config, spreadOptions, designerInitialized, consumerTheme } =
        committedProps.current;
      const designer = new DesignerComponent(
        host,
        config,
        undefined,
        spreadOptions,
      );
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
    },
    [publishDesigner],
  );

  // Eccezione STD-06 / B6: sincronizza config e tema prima del paint, solo dopo il commit.
  // Sostituire la ref dell’host a ogni aggiornamento ricreerebbe il Designer;
  // modificarli durante il render propagherebbe aggiornamenti da render React scartati.
  useLayoutEffect(() => {
    const previous = committedProps.current;
    committedProps.current = props;
    if (instance.current && previous.config !== config && config) {
      instance.current.setConfig(config);
    }
    if (
      instance.current &&
      !sameConsumerTheme(previous.consumerTheme, consumerTheme)
    ) {
      applyConsumerTheme(instance.current, consumerTheme);
    }
  });

  return (
    <div
      ref={handleHost}
      className={className}
      style={{ width: '100%', height: '100%', ...styleInfo }}
    >
      {children}
    </div>
  );
};

// Le versioni compatibili precedenti del Designer espongono solo il collegamento al tema originale.
function applyConsumerTheme(
  designer: DesignerComponent,
  theme?: DesignerConfigProviderTheme,
): void {
  if (typeof designer.setConsumerConfigProviderTheme === 'function')
    designer.setConsumerConfigProviderTheme(theme);
  else designer.setConfigProviderTheme(theme);
}
