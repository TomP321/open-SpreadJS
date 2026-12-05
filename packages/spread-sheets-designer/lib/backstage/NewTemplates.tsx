import type { FC } from 'react';

interface NewTemplatesProps {
  label: string;
  onBlank: () => void;
}

/** 3x5 pixel glyphs of the header captions (one string per row, `#` = ink). */
const GLYPHS: Record<string, readonly string[]> = {
  A: ['.#.', '#.#', '###', '#.#', '#.#'],
  B: ['##.', '#.#', '##.', '#.#', '##.'],
  C: ['.##', '#..', '#..', '#..', '.##'],
  '1': ['.#.', '##.', '.#.', '.#.', '###'],
  '2': ['##.', '..#', '.#.', '#..', '###'],
  '3': ['##.', '..#', '.#.', '..#', '##.'],
  '4': ['#.#', '#.#', '###', '..#', '..#'],
  '5': ['###', '#..', '##.', '..#', '##.'],
  '6': ['.##', '#..', '###', '#.#', '###'],
  '7': ['###', '..#', '.#.', '.#.', '.#.'],
};

const Glyph: FC<{ char: string; x: number; y: number }> = ({ char, x, y }) => (
  <g fill="#555">
    {GLYPHS[char].flatMap((row, r) =>
      [...row].map((ink, c) =>
        ink === '#' ? (
          <rect
            key={`${r}-${c}`}
            x={x + c * 1.5}
            y={y + r * 1.5}
            width="1.5"
            height="1.5"
          />
        ) : null,
      ),
    )}
  </g>
);

/** A drawn blank-sheet thumbnail: header strip, row numbers and a selected first cell. */
const SheetThumbnail: FC = () => (
  <svg
    className="gc-designer-new-thumb"
    width="200"
    height="150"
    viewBox="0 0 200 150"
    aria-hidden="true"
  >
    <rect
      x="0.5"
      y="0.5"
      width="199"
      height="149"
      rx="3"
      fill="#fff"
      stroke="#8b8b8b"
    />
    <rect x="1" y="1" width="198" height="17" fill="#f1f1f1" />
    <rect x="1" y="18" width="23" height="131" fill="#f1f1f1" />
    {[24, 90, 156].map((x) => (
      <path key={x} d={`M${x} 1V149`} stroke="#d9d9d9" />
    ))}
    {[0, 1, 2, 3, 4, 5, 6].map((row) => (
      <path key={row} d={`M1 ${36 + row * 18.5}H199`} stroke="#d9d9d9" />
    ))}
    <rect x="24.5" y="18.5" width="65" height="18" fill="none" stroke="#444" />
    {['A', 'B', 'C'].map((letter, index) => (
      <Glyph key={letter} char={letter} x={[55, 121, 175][index]} y={6} />
    ))}
    {['1', '2', '3', '4', '5', '6', '7'].map((digit, index) => (
      <Glyph key={digit} char={digit} x={10.5} y={24 + index * 18.5} />
    ))}
  </svg>
);

/** Workbook templates of the New page: the blank workbook, shown as a thumbnail with its caption. */
export const NewTemplates: FC<NewTemplatesProps> = ({ label, onBlank }) => (
  <div className="gc-file-menu-list-new">
    <button
      type="button"
      className="gc-designer-new-template"
      onClick={onBlank}
    >
      <SheetThumbnail />
      <span className="gc-designer-tempalte-thumb-text">{label}</span>
    </button>
  </div>
);
