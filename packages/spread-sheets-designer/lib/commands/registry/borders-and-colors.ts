import type { Spec } from "./spec.ts";
import { r } from "./resources.ts";

export const createBordersAndColorsSpecs = (): Record<string, Spec> => ({
  border: { title: r("border"), iconClass: "ribbon-button-border" },
  bottomBorder: {
    title: r("bottomBorder"),
    iconClass: "ribbon-control-dropdown-bottomborder",
  },
  topBorder: {
    title: r("topBorder"),
    iconClass: "ribbon-control-dropdown-topborder",
  },
  leftBorder: {
    title: r("leftBorder"),
    iconClass: "ribbon-control-dropdown-leftborder",
  },
  rightBorder: {
    title: r("rightBorder"),
    iconClass: "ribbon-control-dropdown-rightborder",
  },
  noBorder: {
    title: r("noBorder"),
    iconClass: "ribbon-control-dropdown-noborder",
  },
  allBorder: {
    title: r("allBorder"),
    iconClass: "ribbon-control-dropdown-allborder",
  },
  outsideBorder: {
    title: r("outsideBorder"),
    iconClass: "ribbon-control-dropdown-outsideborder",
  },
  thickBoxBorder: {
    title: r("thickBoxBorder"),
    iconClass: "ribbon-control-dropdown-thickboxborder",
  },
  bottomDoubleBorder: {
    title: r("bottomDoubleBorder"),
    iconClass: "ribbon-control-dropdown-bottomdoubleborder",
  },
  thickBottomBorder: {
    title: r("thickBottomBorder"),
    iconClass: "ribbon-control-dropdown-thickbottomborder",
  },
  topBottomBorder: {
    title: r("topBottomBorder"),
    iconClass: "ribbon-control-dropdown-topbottomborder",
  },
  topThickBottomBorder: {
    title: r("topThickBottomBorder"),
    iconClass: "ribbon-control-dropdown-topthickbottomborder",
  },
  topDoubleBottomBorder: {
    title: r("topDoubleBottomBorder"),
    iconClass: "ribbon-control-dropdown-topdoublebottomborder",
  },
  moreBorder: {
    title: r("moreBorders"),
    iconClass: "ribbon-control-dropdown-moreborder",
  },
  backColor: {
    title: r("backColor"),
    type: "colorPicker",
    iconClass: "back-color-icon",
  },
  foreColor: {
    title: r("fontColor"),
    type: "colorPicker",
    iconClass: "fore-color-icon",
  },
});
