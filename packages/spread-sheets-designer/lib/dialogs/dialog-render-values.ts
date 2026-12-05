import { resolveText, getResources } from '../resolve.ts';

/** TASK 87: caption helper for the dialog-host-internal bodies (`dialogs` subtree). */
export function dh(
  designer: { resources: Record<string, unknown> } | undefined,
  key: string,
  fallback: string,
): string {
  return (
    resolveText(
      `\${res.dialogs.${key}}`,
      designer?.resources ?? getResources(),
    ) || fallback
  );
}

export function getPath(
  object: Record<string, unknown>,
  path?: string,
): unknown {
  if (!path) return undefined;
  let current: unknown = object;
  for (const part of path.split('.')) {
    if (current == null) return undefined;
    // Templates can address arbitrary property paths; non-null values use normal JS property access.
    current = (current as Record<string, unknown>)[part];
  }
  return current;
}

export function interpolate(
  value: unknown,
  data: Record<string, unknown>,
  resources: unknown,
): string {
  if (value == null) return '';
  let out = resolveText(value, resources);
  out = out.replace(/\{([^}]+)\}/g, (_m, key: string) => {
    const found = getPath(data, key);
    return found == null ? '' : String(found);
  });
  return out;
}

/** A `ComboBox`/`List` item as templates and dialog data carry them. */
export interface ListItem {
  value?: unknown;
  text?: string;
}

export function convertOption(items: unknown, raw: string): unknown {
  if (!Array.isArray(items)) return raw;
  // Template option arrays use the ListItem shape, but arrive from an unknown binding.
  const found = (items as ListItem[]).find(
    (item) => String(item.value) === raw,
  );
  return found ? found.value : raw;
}

export function normalizeColor(value: string): string {
  if (/^#[0-9a-f]{6}$/i.test(value)) return value;
  if (/^#[0-9a-f]{3}$/i.test(value))
    return `#${value[1]}${value[1]}${value[2]}${value[2]}${value[3]}${value[3]}`;
  return '#ffffff';
}

const LINK_THEME_KEYS: Record<string, string> = {
  linkColor: 'hyperlink',
  visitedLinkColor: 'followedHyperlink',
};

/** Swatch shown while a link colour binding is still empty: the workbook theme's (followed) hyperlink colour. */
export function defaultPickerColor(
  designer: { getWorkbook?: () => unknown },
  bindingPath: string | undefined,
): string {
  const key = bindingPath ? LINK_THEME_KEYS[bindingPath] : undefined;
  if (!key) return '#ffffff';
  try {
    // The workbook is the public Workbook API; only the theme lookup is used here.
    const sheet = (
      designer.getWorkbook?.() as {
        getActiveSheet: () => {
          currentTheme: () => { getColor: (name: string) => string };
        };
      }
    ).getActiveSheet();
    const color = sheet.currentTheme().getColor(key);
    return /^#/.test(color) ? color : '#ffffff';
  } catch {
    return '#ffffff';
  }
}
