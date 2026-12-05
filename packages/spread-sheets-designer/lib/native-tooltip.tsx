import {
  cloneElement,
  isValidElement,
  type FC,
  type ReactElement,
  type ReactNode,
} from 'react';

export interface NativeTooltipProps {
  title?: ReactNode;
  children: ReactElement;
  /** Accepted for call-site compatibility; a native tooltip has no placement, trigger, layer or open state. */
  placement?: string;
  trigger?: string[];
  zIndex?: number;
  open?: boolean;
}

/**
 * Tooltip of the Designer: the control carries a native `title`, exactly as the reference does, so the
 * browser renders the hint (delay, size, font, colours and position come from the platform).
 * A control that already has its own `title` keeps it.
 */
export const Tooltip: FC<NativeTooltipProps> = ({ title, children }) => {
  if (
    typeof title !== 'string' ||
    title === '' ||
    !isValidElement<{ title?: string }>(children)
  )
    return children;
  return children.props.title === undefined
    ? cloneElement(children, { title })
    : children;
};
