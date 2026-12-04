import { Flex } from 'antd';
import type { FC } from 'react';
import { ShapeStyleTileControl } from '../direct-controls/ShapeStyleTileControl.tsx';

export const ShapeStylesMoreMenu: FC = () => (
  <Flex wrap gap="small">
    {[1, 2, 3, 4, 5, 6, 7].map(index => <ShapeStyleTileControl key={index} name={`shapeStyle${index}`} />)}
  </Flex>
);
