import { commandId, dropdown, group } from "./builders.ts";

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
    commandId("separator"),
    commandId("moreIconSetRules"),
  ],
  { dropdownMaxWidth: 230 },
);
