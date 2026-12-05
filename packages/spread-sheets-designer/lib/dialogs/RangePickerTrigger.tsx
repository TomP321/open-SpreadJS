import { Button, type ButtonProps } from 'antd';
import type { FC } from 'react';

/** Shared range selection action; Ant Design owns the control's appearance. */
export const RangePickerTrigger: FC<ButtonProps> = (props) => (
  <Button
    size="small"
    icon={
      <svg
        viewBox="0 0 16 16"
        width="1em"
        height="1em"
        fill="none"
        stroke="currentColor"
        aria-hidden="true"
      >
        <rect x="1.5" y="2.5" width="13" height="11" rx="1" />
        <path d="M1.5 6h13M6 6v7.5M10 6v7.5M1.5 10h13" />
      </svg>
    }
    {...props}
  />
);
