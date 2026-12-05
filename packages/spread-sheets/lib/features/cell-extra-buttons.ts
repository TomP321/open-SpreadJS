import { asRecord } from '../object-access.ts';
import { enumValue } from './cell-extra-enum.ts';

const POSITIONS = ['left', 'right', 'leftOfText', 'rightOfText'];
const VISIBILITIES = ['always', 'onSelected', 'onEditing'];
const IMAGE_TYPES = [
  'none',
  'custom',
  'clear',
  'cancel',
  'ok',
  'dropdown',
  'ellipsis',
  'left',
  'right',
  'plus',
  'minus',
  'undo',
  'redo',
  'search',
  'separator',
  'spinLeft',
  'spinRight',
  'collapse',
  'expand',
];
const CAPTION_ALIGNS = ['left', 'right'];

export interface ResolvedButton {
  index: number;
  option: Record<string, unknown>;
  /** 0 left, 1 right, 2 leftOfText, 3 rightOfText */
  position: number;
  /** ButtonImageType */
  imageType: number;
  /** ButtonVisibility */
  visibility: number;
  /** CaptionAlignment */
  captionAlign: number;
  enabled: boolean;
  useButtonStyle: boolean;
  width?: number;
  caption: string;
  imageSrc: string;
  imageWidth: number;
  imageHeight: number;
  backColor?: string;
  hoverBackColor?: string;
}

/** Normalize one style.cellButtons entry into the resolved shape used for painting and hit-testing. */
export function resolveButton(option: unknown, index: number): ResolvedButton {
  const source = asRecord(option ?? {});
  const imageSize = asRecord(source.imageSize ?? {});
  return {
    index,
    option: source,
    position: enumValue(source.position, POSITIONS, 1, {
      left: 0,
      right: 1,
      leftOfText: 2,
      rightOfText: 3,
    }),
    imageType: enumValue(
      source.imageType,
      IMAGE_TYPES,
      0,
      Object.fromEntries(IMAGE_TYPES.map((name, i) => [name, i])),
    ),
    visibility: enumValue(source.visibility, VISIBILITIES, 0, {
      always: 0,
      onSelected: 1,
      onEditing: 2,
    }),
    captionAlign: enumValue(source.captionAlign, CAPTION_ALIGNS, 1, {
      left: 0,
      right: 1,
    }),
    enabled: source.enabled !== false,
    useButtonStyle: !!source.useButtonStyle,
    width:
      typeof source.width === 'number' && Number.isFinite(source.width)
        ? source.width
        : undefined,
    caption: String(source.caption ?? ''),
    imageSrc: String(source.imageSrc ?? ''),
    imageWidth: Number(imageSize.width ?? 16) || 16,
    imageHeight: Number(imageSize.height ?? 16) || 16,
    backColor:
      source.buttonBackColor == null || source.buttonBackColor === ''
        ? undefined
        : String(source.buttonBackColor),
    hoverBackColor:
      source.hoverBackColor == null || source.hoverBackColor === ''
        ? undefined
        : String(source.hoverBackColor),
  };
}

/** All resolved buttons of a style, filtered by visibility against the paint context. */
export function visibleButtons(
  style: Record<string, unknown>,
  state: { active: boolean; editing: boolean },
): ResolvedButton[] {
  const list = style.cellButtons;
  if (!Array.isArray(list) || !list.length) return [];
  const result: ResolvedButton[] = [];
  list.forEach((option, index) => {
    const button = resolveButton(option, index);
    if (button.visibility === 1 && !state.active && !state.editing) return;
    if (button.visibility === 2 && !state.editing) return;
    result.push(button);
  });
  return result;
}
