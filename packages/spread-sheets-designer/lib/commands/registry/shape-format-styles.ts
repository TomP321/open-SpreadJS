import type { Spec } from "./spec.ts";
import { rc, rcT } from "./resources.ts";

export const createShapeFormatStylesSpecs = (): Record<string, Spec> => ({
  /* Shape Format contextual tab (task 8). */
  shapeFormatInsertShapes: {
    text: rc("shapeFormatInsertShapesText"),
    title: rc("shapeFormatInsertShapes"),
    type: "dropdown",
    iconClass: "ribbon-button-shapes",
    bigButton: true,
    maxWidth: 47,
  },
  changeShape: {
    text: rc("changeShape"),
    title: rc("changeShape"),
    type: "dropdown",
    iconClass: "ribbon-button-shape-change",
    bigButton: true,
    maxWidth: 56.7,
    dropdownList: [
      { text: rcT("rectangle"), value: "1" },
      { text: rcT("roundedRectangle"), value: "5" },
      { text: rcT("parallelogram"), value: "2" },
      { text: rcT("trapezoid"), value: "3" },
      { text: rcT("diamond"), value: "4" },
      { text: rcT("octagon"), value: "6" },
      { text: rcT("isoscelesTriangle"), value: "7" },
      { text: rcT("rightTriangle"), value: "8" },
      { text: rcT("oval"), value: "9" },
      { text: rcT("hexagon"), value: "10" },
      { text: rcT("pentagon"), value: "12" },
      { text: rcT("heart"), value: "21" },
      { text: rcT("smileyFace"), value: "17" },
      { text: rcT("rightArrow"), value: "33" },
    ],
  },
  shapeStyle1: { title: rc("shapeStyle1"), iconClass: "ribbon-shape-style-1" },
  shapeStyle2: { title: rc("shapeStyle2"), iconClass: "ribbon-shape-style-2" },
  shapeStyle3: { title: rc("shapeStyle3"), iconClass: "ribbon-shape-style-3" },
  shapeStyle4: { title: rc("shapeStyle4"), iconClass: "ribbon-shape-style-4" },
  shapeStyle5: { title: rc("shapeStyle5"), iconClass: "ribbon-shape-style-5" },
  shapeStyle6: { title: rc("shapeStyle6"), iconClass: "ribbon-shape-style-6" },
  shapeStyle7: { title: rc("shapeStyle7"), iconClass: "ribbon-shape-style-7" },
  /* The gallery spinner of the trial's Shape Styles strip (TASK 55): a dropdown listing all quick styles. */
  shapeStylesMore: { title: rc("shapeStylesMore"), type: "dropdown" },
  shapeAltText: {
    text: rc("shapeAltText"),
    title: rc("shapeAltText"),
    iconClass: "ribbon-button-shape-alt-text",
    bigButton: true,
    maxWidth: 51.1,
  },
});
