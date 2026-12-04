

const EDITOR_STYLE_ID = 'gc-os-comment-editor-styles';

/**
 * Inject the card CSS inline styles cannot express: the editor placeholder is a pure
 * `::before` visual keyed off [data-os-empty][data-placeholder], so it is never part of
 * the input's textContent. An empty input therefore keeps Post disabled, posts nothing,
 * and every keypress inserts a character instead of "deleting" the placeholder.
 */
export function ensureEditorStyles(): void {
  if (document.getElementById(EDITOR_STYLE_ID)) return;
  const style = document.createElement('style');
  style.id = EDITOR_STYLE_ID;
  style.textContent = [
    '.os-thread-card .editor-input[data-os-empty]::before {',
    ' content: attr(data-placeholder);',
    ' position: absolute;',
    ' color: #999;',
    ' pointer-events: none;',
    ' user-select: none;',
    ' -webkit-user-select: none;',
    '}',
  ].join('\n');
  (document.head ?? document.documentElement).append(style);
}
