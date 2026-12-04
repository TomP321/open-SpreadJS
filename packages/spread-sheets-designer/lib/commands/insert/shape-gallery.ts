import { g } from './gallery-label.ts';

/* Gallery metadata. The category names, item ids and order are transcribed from the
 * running trial's shape gallery DOM (`insert-shape-item-<id>` classes); geometry names
 * are the public AutoShapeType presets. */
export interface ShapeGalleryEntry { id: string; preset: string; startArrow?: boolean; endArrow?: boolean }
export interface ShapeGalleryGroup { title: string; items: ShapeGalleryEntry[] }

const CONNECTORS: ShapeGalleryEntry[] = [
  { id: 'noHeadStraight', preset: 'line' },
  { id: 'endArrowHeadStraight', preset: 'line', endArrow: true },
  { id: 'beginEndArrowHeadStraight', preset: 'line', startArrow: true, endArrow: true },
  { id: 'Elbow', preset: 'Elbow' },
  { id: 'endArrowHeadElbow', preset: 'Elbow', endArrow: true },
  { id: 'beginEndArrowHeadElbow', preset: 'Elbow', startArrow: true, endArrow: true },
  { id: 'Curved', preset: 'Curved' },
  { id: 'endArrowHeadCurved', preset: 'Curved', endArrow: true },
  { id: 'beginEndArrowHeadCurved', preset: 'Curved', startArrow: true, endArrow: true },
];
const RECTANGLES: ShapeGalleryEntry[] = [
  'rectangle', 'roundedRectangle', 'snip1Rectangle', 'snip2SameRectangle', 'snip2DiagRectangle',
  'snipRoundRectangle', 'round1Rectangle', 'round2SameRectangle', 'round2DiagRectangle',
].map(id => ({ id, preset: id }));
const BASIC_SHAPES: ShapeGalleryEntry[] = [
  'hor-text-box', 'oval', 'isoscelesTriangle', 'rightTriangle', 'parallelogram', 'trapezoid', 'diamond',
  'regularPentagon', 'hexagon', 'heptagon', 'octagon', 'decagon', 'dodecagon', 'pie', 'chord', 'tear',
  'frame', 'halfFrame', 'corner', 'diagonalStripe', 'cross', 'plaque', 'can', 'cube', 'bevel', 'donut',
  'noSymbol', 'blockArc', 'foldedCorner', 'smileyFace', 'heart', 'lightningBolt', 'sun', 'moon', 'cloud',
  'arc', 'doubleBracket', 'doubleBrace', 'leftBracket', 'rightBracket', 'leftBrace', 'rightBrace',
  'upDownArrowCallout', 'actionButtonHome', 'actionButtonHelp', 'actionButtonInformation',
  'actionButtonBackorPrevious', 'actionButtonForwardorNext', 'actionButtonBeginning', 'actionButtonEnd',
  'actionButtonReturn', 'actionButtonDocument', 'actionButtonSound', 'actionButtonMovie',
  'flowchartOfflineStorage', 'leftRightRibbon', 'chartStar', 'chartPlus', 'lineInverse',
  'leftCircularArrow', 'leftRightCircularArrow', 'swooshArrow', 'chartX', 'gear6', 'gear9', 'funnel',
  'pieWedge', 'nonIsoscelesTrapezoid', 'cornerTabs', 'squareTabs', 'plaqueTabs',
].map(id => ({ id, preset: id }));
const BLOCK_ARROWS: ShapeGalleryEntry[] = [
  'rightArrow', 'leftArrow', 'upArrow', 'downArrow', 'leftRightArrow', 'upDownArrow', 'quadArrow',
  'leftRightUpArrow', 'bentArrow', 'uTurnArrow', 'leftUpArrow', 'bentUpArrow', 'curvedRightArrow',
  'curvedLeftArrow', 'curvedUpArrow', 'curvedDownArrow', 'stripedRightArrow', 'notchedRightArrow',
  'pentagon', 'chevron', 'rightArrowCallout', 'downArrowCallout', 'leftArrowCallout', 'upArrowCallout',
  'leftRightArrowCallout', 'quadArrowCallout', 'circularArrow',
].map(id => ({ id, preset: id }));
const EQUATION: ShapeGalleryEntry[] = ['mathPlus', 'mathMinus', 'mathMultiply', 'mathDivide', 'mathEqual', 'mathNotEqual'].map(id => ({ id, preset: id }));
const FLOWCHART: ShapeGalleryEntry[] = [
  'flowchartProcess', 'flowchartAlternateProcess', 'flowchartDecision', 'flowchartData',
  'flowchartPredefinedProcess', 'flowchartInternalStorage', 'flowchartDocument', 'flowchartMultidocument',
  'flowchartTerminator', 'flowchartPreparation', 'flowchartManualInput', 'flowchartManualOperation',
  'flowchartConnector', 'flowchartOffpageConnector', 'flowchartCard', 'flowchartPunchedTape',
  'flowchartSummingJunction', 'flowchartOr', 'flowchartCollate', 'flowchartSort', 'flowchartExtract',
  'flowchartMerge', 'flowchartStoredData', 'flowchartDelay', 'flowchartSequentialAccessStorage',
  'flowchartMagneticDisk', 'flowchartDirectAccessStorage', 'flowchartDisplay',
].map(id => ({ id, preset: id }));
const STARS: ShapeGalleryEntry[] = [
  'explosion1', 'explosion2', 'shape4pointStar', 'shape5pointStar', 'star6Point', 'star7Point',
  'shape8pointStar', 'star10Point', 'star12Point', 'shape16pointStar', 'shape24pointStar',
  'shape32pointStar', 'upRibbon', 'downRibbon', 'curvedUpRibbon', 'curvedDownRibbon',
  'verticalScroll', 'horizontalScroll', 'wave', 'doubleWave',
].map(id => ({ id, preset: id }));
const CALLOUTS: ShapeGalleryEntry[] = [
  'rectangularCallout', 'roundedRectangularCallout', 'ovalCallout', 'cloudCallout', 'lineCallout2',
  'lineCallout3', 'lineCallout4', 'lineCallout2AccentBar', 'lineCallout3AccentBar', 'lineCallout4AccentBar',
  'lineCallout2NoBorder', 'lineCallout3NoBorder', 'lineCallout4NoBorder',
  'lineCallout2BorderandAccentBar', 'lineCallout3BorderandAccentBar', 'lineCallout4BorderandAccentBar',
].map(id => ({ id, preset: id }));

export const shapeGalleryGroups: ShapeGalleryGroup[] = [
  { title: g('lines'), items: CONNECTORS },
  { title: g('rectangles'), items: RECTANGLES },
  { title: g('basicShapes'), items: BASIC_SHAPES },
  { title: g('blockArrows'), items: BLOCK_ARROWS },
  { title: g('equationShapes'), items: EQUATION },
  { title: g('flowchart'), items: FLOWCHART },
  { title: g('starsAndBanners'), items: STARS },
  { title: g('callouts'), items: CALLOUTS },
];
/** The trial draws the Lines group with 16px icons, every other group with 20px. */
export const shapeGalleryIconSize = (title: string): number => (title === g('lines') || title === 'Lines' ? 16 : 20);
export const shapeGalleryById = new Map<string, ShapeGalleryEntry>(shapeGalleryGroups.flatMap(g => g.items).map(e => [e.id, e]));
