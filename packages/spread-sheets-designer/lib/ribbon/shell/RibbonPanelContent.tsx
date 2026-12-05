import { Button, Flex, theme } from 'antd';
import type { FC } from 'react';
import { useDesigner } from '../../store.ts';
import { resource } from '../../app-helpers.ts';
import type { IRibbonPanel } from '../../types.ts';
import { ClassicPanel, ToolbarPanel } from '../controls.tsx';

interface RibbonPanelContentProps {
  panel: IRibbonPanel;
  toolbar: boolean;
}

export const RibbonPanelContent: FC<RibbonPanelContentProps> = ({
  panel,
  toolbar,
}) => {
  const designer = useDesigner();
  const { token } = theme.useToken();
  const caption =
    resource(designer, '${res.ribbon.menus.collapseRibbon}') ||
    'Collapse the Ribbon';
  return (
    <Flex
      className="gc-designer-ribbon-tabs-content"
      align="center"
      style={{
        background: token.colorBgContainer, // The ribbon panel is rounder than the popups, which use borderRadiusLG.
        borderRadius: token.borderRadiusLG * 2,
        boxShadow: token.boxShadowTertiary,
      }}
    >
      <div className="gc-designer-ribbon-scrollbar-container">
        <div className="gc-designer-ribbon-scrollbar-container-inner">
          <div className="gc-designer-ribbon-group-container">
            <div className="gc-designer-ribbon-group-container-inner">
              {toolbar ? (
                <ToolbarPanel panel={panel} />
              ) : (
                <ClassicPanel panel={panel} />
              )}
            </div>
          </div>
        </div>
      </div>
      <>
        <Button
          type="text"
          size="small"
          className="gc-designer-ribbon-tab-collapsed-button"
          aria-label={caption}
          onClick={() => {
            designer.collapsed = true;
            designer.openMenu = null;
            designer.invalidate();
          }}
        >
          <span className="gc-designer-collapse-chevron" aria-hidden="true" />
        </Button>
      </>
    </Flex>
  );
};
