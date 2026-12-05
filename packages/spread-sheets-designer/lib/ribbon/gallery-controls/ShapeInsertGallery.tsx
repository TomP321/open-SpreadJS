import { Tooltip } from '../../native-tooltip.tsx';
import type { FC } from 'react';
import { shapeGalleryGroups } from '../../commands/insert.ts';
import { shapeGalleryLabels } from '../../commands/insert-shape-names.ts';
import { resource, openRibbonMenu } from '../../app-helpers.ts';
import { Thumbnail } from '../../insert-ui/Thumbnail.tsx';
import { shapePainter } from '../../insert-ui/shape-painter.ts';
import { useDesigner } from '../../store.ts';
import { InlineGalleryFrame } from './InlineGalleryFrame.tsx';

const ALL = shapeGalleryGroups.flatMap((group) =>
  group.items.map((item) => ({ item, lines: group === shapeGalleryGroups[0] })),
);
const ROW_HEIGHT = 30;
const LIST_WIDTH = 148;

/** Rows the flat list needs: the connectors (24px cells) and the other shapes (28px cells) flow into the same rows. */
const contentHeight = (): number => {
  let used = 0,
    rows = 1;
  for (const { lines } of ALL) {
    const cell = lines ? 24 : 28;
    if (used + cell > LIST_WIDTH) {
      rows += 1;
      used = 0;
    }
    used += cell;
  }
  return rows * ROW_HEIGHT;
};

const ShowAllButton: FC = () => {
  const designer = useDesigner();
  return (
    <button
      type="button"
      tabIndex={-1}
      aria-label="Show All"
      title="Show All"
      className="gc-preview-button gc-preview-Show-all-button"
      aria-haspopup="true"
      aria-expanded={designer.openMenu?.command === 'shapeFormatInsertShapes'}
      data-command="ribbon.shapeFormatInsertShapes"
      onClick={(event) => {
        event.stopPropagation();
        const owner = event.currentTarget;
        const frame =
          owner.closest('.gc-inline-gallery')?.getBoundingClientRect() ??
          owner.getBoundingClientRect();
        openRibbonMenu(
          designer,
          'shapeFormatInsertShapes',
          new DOMRect(frame.left, frame.top, 1, 0),
          owner,
        );
      }}
    />
  );
};

/** Shape Format > Insert Shapes: the shape presets as a small scrolling list; a click arms the draw tool. */
export const ShapeInsertGallery: FC = () => {
  const designer = useDesigner();
  return (
    <InlineGalleryFrame
      width={150}
      contentHeight={contentHeight()}
      className="gc-shape-insert-gallery"
      showAll={<ShowAllButton />}
    >
      {ALL.map(({ item, lines }) => {
        const label =
          resource(designer, shapeGalleryLabels[item.id] ?? item.id) || item.id;
        return (
          <Tooltip
            key={item.id}
            title={label}
            placement="bottom"
            zIndex={10001}
          >
            <button
              type="button"
              tabIndex={-1}
              aria-label={label}
              className={`gc-designer-list-option-container warp${lines ? ' gc-shape-item-line' : ''}`}
              onClick={() => {
                designer.drawTool = { kind: 'shape', galleryId: item.id };
                designer.invalidate();
              }}
            >
              <Thumbnail
                size={lines ? 16 : 20}
                paint={shapePainter(item.id, item.preset, {
                  start: item.startArrow,
                  end: item.endArrow,
                })}
              />
            </button>
          </Tooltip>
        );
      })}
    </InlineGalleryFrame>
  );
};
