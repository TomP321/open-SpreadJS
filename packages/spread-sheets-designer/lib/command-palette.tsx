import { Card, Flex, Input, Button, theme, type InputRef } from 'antd';
import {
  type CSSProperties,
  type FC,
  type KeyboardEvent,
  useRef,
  useState,
} from 'react';
import { useDesigner, useDesignerVersion } from './store.ts';
import { resolveText } from './resolve.ts';
import {
  buildPaletteGroups,
  PALETTE_SUGGESTIONS,
  type PaletteItem,
} from './command-palette-model.ts';
import { CommandPaletteResults } from './command-palette-results.tsx';
import { PaletteSearchIcon } from './palette-search-icon.tsx';

// Keep the existing internal import points for the grouping model.
export { buildPaletteGroups, PALETTE_GROUPS } from './command-palette-model.ts';
export type { PaletteGroup, PaletteItem } from './command-palette-model.ts';

export const CommandPalette: FC = () => {
  const designer = useDesigner();
  useDesignerVersion();
  const { token } = theme.useToken();
  const searchInput = useRef<InputRef>(null);
  const [query, setQuery] = useState('');
  const [index, setIndex] = useState(0);
  const close = (): void => {
    designer.executeSpecial('commandPaletteButton', null);
  };
  const known = designer.searchCommands('', Number.MAX_SAFE_INTEGER);
  const titleMap = new Map(known.map((item) => [item.name, item]));
  const handleRun = (item: PaletteItem & { findText?: string }): void => {
    close();
    if (item.findText !== undefined) designer.openFind('find', item.findText);
    else designer.executeCommand(item.name, item.name);
    designer.invalidate();
  };
  const groups = buildPaletteGroups(
    query,
    query.trim() ? designer.searchCommands(query, 8) : [],
    designer.recentCommands
      .map((name) => titleMap.get(name))
      .filter((item): item is PaletteItem => !!item)
      .slice(0, 5),
    PALETTE_SUGGESTIONS.map((name) => titleMap.get(name)).filter(
      (item): item is PaletteItem => !!item,
    ),
  );
  const flat = groups.flatMap((group) => group.items);
  const clampedIndex = Math.min(index, Math.max(0, flat.length - 1));
  const handleKeyDown = (event: KeyboardEvent): void => {
    switch (event.key) {
      case 'Escape':
        event.stopPropagation();
        close();
        break;
      case 'Enter': {
        event.preventDefault();
        const item = flat[clampedIndex];
        if (item) handleRun(item);
        break;
      }
      case 'ArrowDown':
        event.preventDefault();
        setIndex(flat.length ? (clampedIndex + 1) % flat.length : 0);
        break;
      case 'ArrowUp':
        event.preventDefault();
        setIndex(
          flat.length ? (clampedIndex - 1 + flat.length) % flat.length : 0,
        );
        break;
    }
  };
  const handleQueryChange = (value: string): void => {
    setQuery(value);
    setIndex(0);
  };
  const searchLabel =
    resolveText('${res.panels.paletteSearch}', designer.resources) ||
    'Search for actions, text, and more';
  const clearLabel = resolveText('${res.clear}', designer.resources) || 'Clear';
  // Nested inputs and buttons still read the host's legacy font variable.
  const surfaceStyle: CSSProperties & { '--designer-font': string } = {
    '--designer-font': token.fontFamily,
    background: token.colorBgElevated,
    color: token.colorText,
    fontFamily: token.fontFamily,
    fontSize: token.fontSize,
    lineHeight: token.lineHeight,
    borderRadius: token.borderRadiusLG,
    boxShadow: token.boxShadowSecondary,
  };
  return (
    <div className="gc-designer-command-palette-mask" onMouseDown={close}>
      <Card
        className="gc-designer-command-palette gc-command-palette"
        size="small"
        style={surfaceStyle}
        onMouseDown={(event) => event.stopPropagation()}
        onKeyDown={handleKeyDown}
      >
        <Flex vertical gap="small">
          <Flex gap="small" align="center">
            <Input
              ref={searchInput}
              prefix={<PaletteSearchIcon />}
              autoFocus
              maxLength={50}
              aria-label={searchLabel}
              placeholder={searchLabel}
              value={query}
              onChange={(event) => handleQueryChange(event.target.value)}
            />
            {query && (
              <Button
                aria-label={clearLabel}
                title={clearLabel}
                type="text"
                onClick={() => {
                  handleQueryChange('');
                  searchInput.current?.focus();
                }}
              >
                ×
              </Button>
            )}
          </Flex>
          <CommandPaletteResults
            groups={groups}
            activeIndex={clampedIndex}
            onHighlight={setIndex}
            onRun={handleRun}
          />
        </Flex>
      </Card>
    </div>
  );
};
