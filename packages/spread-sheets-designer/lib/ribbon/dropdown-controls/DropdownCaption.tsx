import type { FC } from 'react';
import { DropdownTriangle } from '../shell/DropdownTriangle.tsx';

export interface DropdownCaptionProps {
  text?: string;
  vertical?: boolean;
}

/** Caption of a drop-down trigger: optional text (big buttons) above a caret. */
export const DropdownCaption: FC<DropdownCaptionProps> = ({
  text,
  vertical,
}) => (
  <>
    {text && (
      <span
        className={`gc-designer-ribbon-text${vertical ? '' : ' gc-designer-ribbon-text-inline'}`}
      >
        {text}
      </span>
    )}
    <DropdownTriangle />
  </>
);
