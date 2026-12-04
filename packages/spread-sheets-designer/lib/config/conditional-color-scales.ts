import { c, dropdown, group } from "./builders.ts";

export const colorScaleMenu = dropdown(
  "colorScalesList",
  [
    group("colorScalesList2", [
      "colorScaleGyr",
      "colorScaleRyg",
      "colorScaleGwr",
      "colorScaleRwg",
      "colorScaleBwr",
      "colorScaleRwb",
      "colorScaleWr",
      "colorScaleRw",
      "colorScaleGw",
      "colorScaleWg",
      "colorScaleGy",
      "colorScaleYg",
    ]),
    c("separator"),
    c("moreColorScaleRules"),
  ],
  { dropdownMaxWidth: 170 },
);
