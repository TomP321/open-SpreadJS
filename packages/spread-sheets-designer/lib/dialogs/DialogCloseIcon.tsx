import type { FC } from 'react';

/** Close glyph of the dialog frames: two crossed strokes drawn as our own vector, 16x16. */
export const DialogCloseIcon: FC = () => (
  <svg
    className="gc-designer-dialog-close-icon"
    width="16"
    height="16"
    viewBox="0 0 16 16"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.2"
    aria-hidden="true"
  >
    <path d="M3.5 3.5l9 9M12.5 3.5l-9 9" />
  </svg>
);
