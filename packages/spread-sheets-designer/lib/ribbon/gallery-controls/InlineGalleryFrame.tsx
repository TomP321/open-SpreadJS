import { useState, type FC, type ReactNode } from 'react';

/** Distance one press of the up/down buttons moves the list (the viewport height, as in the reference). */
export const INLINE_GALLERY_STEP = 66;

interface InlineGalleryFrameProps {
  /** Total width of the framed list (border included), the three buttons sit to its right. */
  width: number;
  /** Height of the whole list content, used to stop the scrolling at its end. */
  contentHeight: number;
  /** The "show all" button: it opens the full gallery. */
  showAll: ReactNode;
  className: string;
  children: ReactNode;
}

const VIEWPORT = 66;

/** A framed, button-scrolled list of tiles shown inline in a ribbon group (Insert Shapes, Shape Styles). */
export const InlineGalleryFrame: FC<InlineGalleryFrameProps> = ({
  width,
  contentHeight,
  showAll,
  className,
  children,
}) => {
  const [offset, setOffset] = useState(0);
  const maxOffset = Math.max(0, contentHeight - VIEWPORT);
  const move = (delta: number): void =>
    setOffset((current) => Math.min(maxOffset, Math.max(0, current + delta)));
  return (
    <div
      className={`gc-ribbon-list-preview gc-inline-gallery ${className}`}
      style={{ width: width + 20 }}
    >
      <div className="gc-preview-content" style={{ width }}>
        <div className="gc-inline-gallery-list" style={{ marginTop: -offset }}>
          {children}
        </div>
      </div>
      <div className="gc-preview-buttonContainer">
        <button
          type="button"
          tabIndex={-1}
          aria-label="Move Up"
          title="Move Up"
          disabled={offset <= 0}
          className={`gc-preview-button gc-preview-up-button${offset <= 0 ? ' disabled' : ''}`}
          onClick={() => move(-INLINE_GALLERY_STEP)}
        />
        <button
          type="button"
          tabIndex={-1}
          aria-label="Move Down"
          title="Move Down"
          disabled={offset >= maxOffset}
          className={`gc-preview-button gc-preview-down-button${offset >= maxOffset ? ' disabled' : ''}`}
          onClick={() => move(INLINE_GALLERY_STEP)}
        />
        {showAll}
      </div>
    </div>
  );
};
