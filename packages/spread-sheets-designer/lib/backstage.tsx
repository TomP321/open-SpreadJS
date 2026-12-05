import { Flex, Typography, theme } from 'antd';
import { useState, type CSSProperties, type FC } from 'react';
import { useDesigner } from './store.ts';
import { resolveText } from './resolve.ts';
import { confirmNewWorkbook } from './designer-file.ts';
import { useFileMenuText } from './backstage/useFileMenuText.ts';
import { BackstageNavigation } from './backstage/BackstageNavigation.tsx';
import { NewTemplates } from './backstage/NewTemplates.tsx';
import { OpenPage } from './backstage/OpenPage.tsx';
import { SavePage } from './backstage/SavePage.tsx';
import { ImportPage } from './backstage/ImportPage.tsx';
import { ExportPage } from './backstage/ExportPage.tsx';
import { PrintPage } from './backstage/PrintPage.tsx';
import { InfoPage } from './backstage/InfoPage.tsx';

export const Backstage: FC = () => {
  const d = useDesigner();
  const { token } = theme.useToken();
  const [category, setCategory] = useState('New');
  const label = useFileMenuText();

  // The legacy host font rule also applies to nested Ant Design inputs and buttons.
  const surfaceStyle: CSSProperties & { '--designer-font': string } = {
    '--designer-font': token.fontFamily,
    background: token.colorBgContainer,
    color: token.colorText,
    fontFamily: token.fontFamily,
    fontSize: token.fontSize,
    lineHeight: token.lineHeight,
  };

  return (
    <Flex
      className="gc-designer-panel gc-designer-backstage"
      role="dialog"
      aria-label={
        resolveText('${res.ribbon.commands.fileMenuPanel}', d.resources) ||
        'File'
      }
      style={surfaceStyle}
    >
      <BackstageNavigation category={category} onChange={setCategory} />
      <Flex
        className={`gc-designer-backstage-content gc-designer-backstage-page-${category.toLowerCase()}`}
        vertical
        style={{ padding: token.paddingLG }}
      >
        <Typography.Title
          level={2}
          className={
            category === 'New' ? 'gc-designer-file-menu-new-title' : undefined
          }
        >
          {label(category)}
        </Typography.Title>
        {category === 'New' && (
          <NewTemplates
            onBlank={() => void confirmNewWorkbook(d)}
            label={resolveText('${res.blank}', d.resources) || 'Blank'}
          />
        )}
        {/* Pages retain options while their controls are absent from inactive pages. */}
        <OpenPage active={category === 'Open'} />
        <SavePage active={category === 'Save'} />
        <ImportPage active={category === 'Import'} />
        <ExportPage active={category === 'Export'} />
        <PrintPage active={category === 'Print'} />
        {category === 'Info' && <InfoPage />}
      </Flex>
    </Flex>
  );
};
