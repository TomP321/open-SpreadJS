import { Tooltip } from '../../native-tooltip.tsx';
import type { FC } from 'react';
import { commandOf, commandTitle } from '../../app-helpers.ts';
import { useDesigner } from '../../store.ts';
import type { ShapeStyleTilePreset } from './shape-style-presets.ts';

interface ShapeStyleTileProps {
  tile: ShapeStyleTilePreset;
  /** Set on the tiles the host app can reach through `data-command`; the extra rows of the popup omit it. */
  commandAttribute?: boolean;
}

/** One "Abc" quick-style tile: a 60x66 cell with a 44x45 rounded sample drawn in the style's colours. */
export const ShapeStyleTile: FC<ShapeStyleTileProps> = ({
  tile,
  commandAttribute = true,
}) => {
  const designer = useDesigner();
  const disabled = designer.getCommandState(tile.command).enabled === false;
  const number = Number(tile.command.slice('shapeStyle'.length));
  // Only the first row has captions of its own: the other rows reuse them with their own number.
  const first = commandOf(designer, `shapeStyle${((number - 1) % 7) + 1}`);
  const title = commandTitle(designer, first, tile.command).replace(
    /\d+$/,
    String(number),
  );
  return (
    <Tooltip title={title} placement="bottom" zIndex={10001}>
      <button
        type="button"
        tabIndex={-1}
        aria-label={title}
        disabled={disabled}
        data-command={commandAttribute ? `ribbon.${tile.command}` : undefined}
        className="shape-style-preview-item gc-list-control-item"
        onClick={() => {
          designer.executeCommand(tile.command, tile.command);
          designer.invalidate();
        }}
      >
        <span
          className="shape-style-preview-backGround-item"
          style={{
            background: tile.fill,
            borderColor: tile.line,
            color: tile.text,
          }}
        >
          Abc
        </span>
      </button>
    </Tooltip>
  );
};
