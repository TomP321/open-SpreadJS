import { Flex, Input, Typography } from 'antd';
import { useState, type FC } from 'react';
import { useDesigner } from '../store.ts';
import { saveWorkbookFile } from '../designer-file.ts';
import { BackstageFlags } from './BackstageFlags.tsx';
import { BigAction } from './BigAction.tsx';
import { DEFAULT_FLAGS, SAVE_FLAGS } from './flags.ts';
import { useBackstageText } from './useBackstageText.ts';
import type { BackstagePageProps } from './types.ts';

export const SavePage: FC<BackstagePageProps> = ({ active }) => {
  const d = useDesigner();
  const bs = useBackstageText();
  const [flags, setFlags] = useState({ ...DEFAULT_FLAGS.save });
  const [fileName, setFileName] = useState('');
  if (!active) return null;
  return (
    <Flex vertical align="start" gap="middle">
      <Typography.Title level={4}>{bs('sjsFile', 'SpreadJS File (.sjs)')}</Typography.Title>
      <BackstageFlags items={SAVE_FLAGS} value={flags} onChange={setFlags} />
      <Flex align="center" gap="small" wrap="wrap">
        <Input aria-label="saveFileName" value={fileName} placeholder={bs('fileName', 'File name')}
          suffix=".sjs" onChange={(event) => setFileName(event.target.value)} />
        <BigAction icon="file-menu-save" label={bs('saveButton', 'Save')} onClick={() => void saveWorkbookFile(d, fileName, flags)} />
      </Flex>
    </Flex>
  );
};
