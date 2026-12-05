import { Flex, theme } from 'antd';
import { useRef, type FC, type ReactNode } from 'react';

interface RibbonCommandFlyoutProps {
  anchor: HTMLElement;
  container: HTMLElement;
  focus: boolean;
  title: string;
  onBack: () => void;
  children: ReactNode;
}

/** Mixed ribbon flyouts may contain another Menu or arbitrary palette controls. */
export const RibbonCommandFlyout: FC<RibbonCommandFlyoutProps> = ({
  anchor,
  container,
  focus,
  title,
  children,
  onBack,
}) => {
  const { token } = theme.useToken();
  const focused = useRef(false);
  const row = anchor.getBoundingClientRect();
  const parent = container.getBoundingClientRect();
  const placeFlyout = (element: HTMLElement | null): void => {
    if (!element) return;
    const bounds = element.getBoundingClientRect();
    const viewport = document.documentElement.clientWidth;
    if (viewport > 0 && bounds.right > viewport - token.paddingXXS)
      element.style.left = `${Math.max(-parent.left, row.left - parent.left - bounds.width)}px`;
    if (focus && !focused.current) {
      const first = element.querySelector<HTMLElement>(
        '[role="menuitem"]:not([aria-disabled="true"]), button:not(:disabled)',
      );
      first?.focus();
      focused.current = !!first;
    }
  };
  return (
    <Flex
      vertical
      ref={placeFlyout}
      role="menu"
      aria-label={title}
      className="gc-designer-ribbon-dropdown gc-designer-submenu"
      onKeyDown={(event) => {
        if (event.key !== 'ArrowLeft') return;
        event.stopPropagation();
        event.preventDefault();
        onBack();
      }}
      style={{
        left: row.right - parent.left,
        top: row.top - parent.top,
        background: token.colorBgElevated,
        boxShadow: token.boxShadowSecondary,
        border: `1px solid ${token.colorBorderSecondary}`,
        borderRadius: token.borderRadiusLG,
        padding: token.paddingXXS,
        width: 'max-content',
        maxWidth: '90vw',
      }}
    >
      {children}
    </Flex>
  );
};
