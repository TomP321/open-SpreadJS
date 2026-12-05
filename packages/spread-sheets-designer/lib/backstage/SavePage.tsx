import { Button, Flex, Input, Typography } from 'antd';
import { useState, type FC } from 'react';
import { useDesigner } from '../store.ts';
import { saveWorkbookFile } from '../designer-file.ts';
import { BackstageFlags } from './BackstageFlags.tsx';
import { DEFAULT_FLAGS, SAVE_FLAGS, SAVE_GROUP_STARTS } from './flags.ts';
import { useBackstageText } from './useBackstageText.ts';
import type { BackstagePageProps } from './types.ts';

export const SavePage: FC<BackstagePageProps> = ({ active }) => {
  const d = useDesigner();
  const bs = useBackstageText();
  const [flags, setFlags] = useState({ ...DEFAULT_FLAGS.save });
  const [fileName, setFileName] = useState('');
  if (!active) return null;
  return (
    <Flex vertical align="start" className="gc-designer-backstage-setting-page">
      <Typography.Title level={4}>
        {bs('sjsFile', 'SpreadJS File (.sjs)')}
      </Typography.Title>
      <BackstageFlags
        items={SAVE_FLAGS}
        value={flags}
        onChange={setFlags}
        groupStarts={SAVE_GROUP_STARTS}
      />
      <Flex align="center" className="gc-designer-backstage-file-name-row">
        <Input
          aria-label="saveFileName"
          value={fileName}
          placeholder={bs('fileName', 'File name')}
          onChange={(event) => setFileName(event.target.value)}
        />
        <span className="gc-designer-backstage-file-extension">.sjs</span>
      </Flex>
      <Button
        className="gc-designer-backstage-save-button"
        onClick={() => void saveWorkbookFile(d, fileName, flags)}
      >
        {bs('saveButton', 'Save')}
      </Button>
    </Flex>
  );
};
