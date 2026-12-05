import { Tooltip } from '../../native-tooltip.tsx';
import type { FC } from 'react';
import { useDesigner } from '../../store.ts';
import { openRibbonMenu, resource } from '../../app-helpers.ts';

/** The "show all" button of the Shape Styles gallery: opens the whole quick-style gallery. */
export const ShapeStylesMoreSpinner: FC = () => {
  const designer = useDesigner();
  const title =
    resource(designer, '${res.ribbon.commands.shapeStylesMore}') ||
    'Shape Styles';
  return (
    <Tooltip title={title} zIndex={10001}>
      <button
        type="button"
        className="gc-preview-button gc-preview-Show-all-button"
        aria-label={title}
        aria-haspopup="true"
        aria-expanded={designer.openMenu?.command === 'shapeStylesMore'}
        tabIndex={-1}
        data-buttontype="dropdown"
        data-command="ribbon.shapeStylesMore"
        onClick={(event) => {
          event.stopPropagation();
          const owner = event.currentTarget;
          const frame =
            owner.closest('.gc-inline-gallery')?.getBoundingClientRect() ??
            owner.getBoundingClientRect();
          openRibbonMenu(
            designer,
            'shapeStylesMore',
            new DOMRect(frame.left, frame.top, 1, 0),
            owner,
          );
        }}
      />
    </Tooltip>
  );
};
