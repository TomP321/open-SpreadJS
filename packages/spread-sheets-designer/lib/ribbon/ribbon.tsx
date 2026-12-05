/* Ribbon container: retain the configured groups and classic/toolbar layout. */
import { Tabs, theme, type TabsProps } from 'antd';
import type { FC } from 'react';
import { useDesigner, useDesignerVersion } from '../store.ts';
import { currentRibbon, resource } from '../app-helpers.ts';
import { ribbonTabLabelResources } from './label-resources.ts';
import { RibbonTabLabel } from './shell/RibbonTabLabel.tsx';
import { RibbonFileButton } from './shell/RibbonFileButton.tsx';
import { RibbonTabArrows } from './shell/RibbonTabArrows.tsx';
import { RibbonPanelContent } from './shell/RibbonPanelContent.tsx';
import { useRibbonThemeStyle } from './shell/useRibbonThemeStyle.ts';
import { useContextualTabActivation } from './shell/useContextualTabActivation.ts';

export const Ribbon: FC = () => {
  const designer = useDesigner();
  useDesignerVersion();
  const { token } = theme.useToken();
  const surface = useRibbonThemeStyle();
  const { panels, ribbonHeight } = currentRibbon(designer);
  const activateContextualTab = useContextualTabActivation(panels);
  const active =
    panels.find((panel) => panel.id === designer.activeTab) ?? panels[0];
  const toolbar = ribbonHeight < 115;
  // The fixed group layout is part of the ribbon container, not the theme of its controls.
  const expandedHeight = toolbar ? Math.max(60, ribbonHeight + 44) : 142;
  const height = designer.collapsed ? 42 : expandedHeight;
  const handleActivate = (id: string): void => {
    designer.activeTab = id;
    designer.collapsed = false;
    designer.openMenu = null;
    designer.invalidate();
  };
  const items: TabsProps['items'] = panels.map((panel) => ({
    key: panel.id,
    label: (
      <RibbonTabLabel
        text={
          (ribbonTabLabelResources[panel.id] &&
            resource(
              designer,
              `\${res.${ribbonTabLabelResources[panel.id]}}`,
            )) ||
          panel.text
        }
        contextual={!!panel.contextual}
      />
    ),
    children:
      !designer.collapsed && active?.id === panel.id ? (
        <RibbonPanelContent panel={panel} toolbar={toolbar} />
      ) : null,
  }));
  return (
    <div
      ref={activateContextualTab}
      className={`gc-designer-ribbon gc-designer-component-container gc-designer-component-container-vertical gc-designer-flex-default${designer.collapsed ? ' gc-designer-ribbon-collapsed' : ''}${toolbar ? ' gc-designer-ribbon-toolbar' : ''}`}
      data-ribbon-mode={toolbar ? 'Toolbar' : 'Classic'}
      data-active-tab={designer.activeTab}
      role="toolbar"
      style={{
        ...surface,
        height,
        padding: `${token.paddingXXS}px ${token.paddingXS}px`,
      }}
    >
      <Tabs
        className="gc-designer-ribbon-tabs"
        size="small"
        activeKey={active?.id}
        items={items}
        destroyOnHidden
        tabBarExtraContent={{
          left: <RibbonFileButton />,
          right: <RibbonTabArrows />,
        }}
        onTabClick={handleActivate}
        onChange={(id) => {
          if (designer.activeTab !== id) handleActivate(id);
        }}
        styles={{ header: { margin: 0 } }}
      />
    </div>
  );
};
