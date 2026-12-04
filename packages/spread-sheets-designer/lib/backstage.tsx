import { Flex, Typography, theme } from 'antd';
import { useState, type CSSProperties, type FC } from 'react';
import { useDesigner } from './store.ts';
import { resolveText } from './resolve.ts';
import { confirmNewWorkbook } from './designer-file.ts';
import { BackstageNavigation } from './backstage/BackstageNavigation.tsx';
import { BigAction } from './backstage/BigAction.tsx';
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
  const label = (key: string): string => resolveText(`\${res.fileMenu.${key.toLowerCase()}}`, d.resources) || key;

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
    <Flex className="gc-designer-panel gc-designer-backstage" role="dialog"
      aria-label={resolveText('${res.ribbon.commands.fileMenuPanel}', d.resources) || 'File'}
      style={surfaceStyle}>
      <BackstageNavigation category={category} onChange={setCategory} label={label} />
      <Flex className="gc-designer-backstage-content" vertical gap="middle"
        style={{ padding: token.paddingLG }}>
        <Typography.Title level={2}>{label(category)}</Typography.Title>
        {category === 'New' && <Flex align="start">
          <BigAction icon="file-menu-new" label={resolveText('${res.blank}', d.resources) || 'Blank'}
            onClick={() => void confirmNewWorkbook(d)} />
        </Flex>}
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
