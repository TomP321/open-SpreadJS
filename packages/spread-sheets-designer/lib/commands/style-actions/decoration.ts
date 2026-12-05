/** Official button field defaults; the trial omits unchanged ones from the serialized style. */
const CELL_BUTTON_DEFAULTS: [string, unknown][] = [
  ['width', 20],
  ['caption', ''],
  ['imageSrc', ''],
  ['captionAlign', 1],
  ['hoverBackColor', ''],
  ['buttonBackColor', ''],
];
/* TASK 149 (ex/fc-cellbutton add-caption/add-command/add-visibility-ok, official): a MODIFIED
 * existing button stores the trial's grey hover colour when its own hoverBackColor is the default. */
const MODIFIED_HOVER_BACK_COLOR = '#d3d3d3';

/** Serialize dialog button state like the official trial: the six core fields are always
 * written; styling fields only when they differ from their defaults. */
export function normalizeCellButtons(
  value: unknown,
): Record<string, unknown>[] {
  if (!Array.isArray(value)) return [];
  return value.map((entry) => {
    // The Cell Buttons dialog supplies mutable records inside its untyped command payload.
    const button = (entry ?? {}) as Record<string, unknown>;
    const touched = button.__touched === true;
    delete button.__touched;
    const out: Record<string, unknown> = {
      imageType: Number(button.imageType ?? 5),
      visibility: Number(button.visibility ?? 0),
      position: Number(button.position ?? 1),
    };
    /* TASK 149 (ex/fc-cellbutton add-ok vs add-caption/add-command/add-visibility-ok, official):
     * a FRESH untouched Add stores the full trial default record (`command:'none'`, `enabled:true`,
     * `useButtonStyle:false`, no hover color); a button the dialog EDITED stores only the changed
     * members plus the resolved grey hover colour `#d3d3d3` (the trial's editor installs it). */
    if (touched) {
      if (!button.hoverBackColor)
        button.hoverBackColor = MODIFIED_HOVER_BACK_COLOR;
      const command = String(button.command ?? '').trim();
      if (command && command.toLowerCase() !== 'none')
        out.command = command.toLowerCase();
      if (button.enabled === false) out.enabled = false;
      if (button.useButtonStyle === true) out.useButtonStyle = true;
    } else {
      out.command = String(button.command ?? 'none');
      out.enabled = button.enabled !== false;
      out.useButtonStyle = !!button.useButtonStyle;
    }
    for (const [key, fallback] of CELL_BUTTON_DEFAULTS) {
      const current = button[key] === undefined ? fallback : button[key];
      if (JSON.stringify(current) !== JSON.stringify(fallback))
        out[key] = current;
    }
    // The optional image-size subrecord is provided by the same dialog.
    const imageSize = button.imageSize as Record<string, unknown> | undefined;
    const width = Number(imageSize?.width ?? button.imageWidth ?? 16);
    const height = Number(imageSize?.height ?? button.imageHeight ?? 16);
    if (width !== 16 || height !== 16) out.imageSize = { width, height };
    return out;
  });
}

/** Keep only the decoration groups the user actually filled in. */
export function normalizeDecoration(
  value: unknown,
): Record<string, unknown> | undefined {
  // The Decoration dialog passes its draft through the generic command value.
  const decoration = (value ?? {}) as Record<string, unknown>;
  const out: Record<string, unknown> = {};
  // The corner-fold editor supplies a nested record (or no value).
  const fold = (decoration.cornerFold ?? {}) as Record<string, unknown>;
  const position = Number(fold.position ?? 0);
  const size = Number(fold.size ?? 0);
  const color = String(fold.color ?? '');
  if (position || size || color) out.cornerFold = { position, size, color };
  // The Decoration dialog supplies one record per icon in its draft array.
  const icons: Record<string, unknown>[] = Array.isArray(decoration.icons)
    ? decoration.icons
    : [];
  // TASK 149 (ex/fc-decoration corner-add/size-3-ok, official): an untouched icon slot serializes as
  // nothing at all — the trial writes `icons` only for icons that actually carry a source/size.
  const filled = icons.filter(
    (icon) =>
      String(icon.src ?? '') ||
      Number(icon.width ?? 16) !== 16 ||
      Number(icon.height ?? 16) !== 16 ||
      Number(icon.position ?? 1) !== 1,
  );
  if (filled.length)
    out.icons = filled.map((icon) => ({
      src: String(icon.src ?? ''),
      position: Number(icon.position ?? 1),
      width: Number(icon.width ?? 16),
      height: Number(icon.height ?? 16),
    }));
  return Object.keys(out).length ? out : undefined;
}
