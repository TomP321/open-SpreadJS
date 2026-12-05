import React, { type FC } from 'react';
import { Typography } from 'antd';

interface LProps {
  children: React.ReactNode;
  className?: string;
}

export const L: FC<LProps> = (props) => (
  <Typography.Text className={props.className ?? 'gc-dialog-label'}>
    {props.children}
  </Typography.Text>
);
