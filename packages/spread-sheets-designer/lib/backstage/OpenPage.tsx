import { Flex, Typography } from 'antd';
import { useState, type FC } from 'react';
import { useDesigner } from '../store.ts';
import { openSpreadJsFile } from '../designer-file.ts';
import { BackstageFlags } from './BackstageFlags.tsx';
import { BigAction } from './BigAction.tsx';
import { DEFAULT_FLAGS, OPEN_FLAGS, OPEN_GROUP_STARTS } from './flags.ts';
import { useBackstageText } from './useBackstageText.ts';
import type { BackstagePageProps } from './types.ts';

export const OpenPage: FC<BackstagePageProps> = ({ active }) => {
  const d = useDesigner();
  const bs = useBackstageText();
  const [flags, setFlags] = useState({ ...DEFAULT_FLAGS.open });
  if (!active) return null;
  return (
    <Flex vertical align="start" className="gc-designer-backstage-setting-page">
      <Typography.Title level={4}>
        {bs('sjsFile', 'SpreadJS File (.sjs)')}
      </Typography.Title>
      <BackstageFlags
        items={OPEN_FLAGS}
        value={flags}
        onChange={setFlags}
        disabledKeys={['incrementalCalculation', 'calcOnDemand']}
        groupStarts={OPEN_GROUP_STARTS}
      />
      <BigAction
        icon="file-menu-sjs"
        label={bs('openSjsButton', 'Open SJS File')}
        onClick={() => void openSpreadJsFile(d, flags)}
      />
    </Flex>
  );
};
