import { Flex } from 'antd';
import type { FC } from 'react';
import { useDesigner } from '../../store.ts';
import { currentPaperName } from '../../designer-state.ts';
import { PAPER_ITEMS } from '../../page-setup.ts';
import { PaperSizeOption } from './PaperSizeOption.tsx';

export const PaperSizeMenu: FC = () => {
  const designer = useDesigner();
  const current = currentPaperName(designer.getWorkbook().getActiveSheet());
  return (
    <Flex vertical gap="small">
      {PAPER_ITEMS.map((item) => (
        <PaperSizeOption
          key={item.text}
          name={item.text}
          size={item.size}
          selected={
            item.text === current &&
            (item.text !== 'Letter' || designer._paperTouched)
          }
        />
      ))}
    </Flex>
  );
};
