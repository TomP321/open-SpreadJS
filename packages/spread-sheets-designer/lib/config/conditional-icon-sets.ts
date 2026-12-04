import { c, dropdown, group } from "./builders.ts";

export const iconSetMenu = dropdown(
  "iconSetList",
  [
    group("directional", [
      "iconSetThreeArrowsColored",
      "iconSetThreeArrowsGray",
      "iconSet3Triangles",
      "iconSetFourArrowsGray",
      "iconSetFourArrowsColored",
      "iconSetFiveArrowsGray",
      "iconSetFiveArrowsColored",
    ]),
    group("shapes", [
      "iconSetThreeTrafficLightsUnRimmed",
      "iconSetThreeTrafficLightsRimmed",
      "iconSetThreeSigns",
      "iconSetFourTrafficLights",
      "iconSetFourRedToBlack",
    ]),
    group("indicators", [
      "iconSetThreeSymbolsCircled",
      "iconSetThreeSymbolsUnCircled",
      "iconSetThreeFlags",
    ]),
    group("ratings", [
      "iconSetThreeStars",
      "iconSetFourRatings",
      "iconSetFiveQuarters",
      "iconSetFiveRatings",
      "iconSetFiveBoxes",
    ]),
    c("separator"),
    c("moreIconSetRules"),
  ],
  { dropdownMaxWidth: 230 },
);
