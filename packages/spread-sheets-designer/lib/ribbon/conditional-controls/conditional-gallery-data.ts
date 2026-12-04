export const dataBarColors: Array<[string, string, string]> = [
  // [name, solid, gradient-inner] — Blue, Green, Red, Orange, Light Blue, Purple.
  ["Blue", "#3579c9", "#9dc3e6"],
  ["Green", "#45ba6f", "#a1dcb6"],
  ["Red", "#e03b3b", "#f0a0a0"],
  ["Orange", "#f79646", "#fcd3b0"],
  ["Light Blue", "#6ea6e0", "#c0d9f2"],
  ["Purple", "#7030a0", "#c4a3dd"],
];

export const colorScalePairs: Array<[string, string[]]> = [
  ["colorScaleGyr", ["#45ba6f", "#ffca00", "#e03b3b"]],
  ["colorScaleRyg", ["#e03b3b", "#ffca00", "#45ba6f"]],
  ["colorScaleGwr", ["#45ba6f", "#ffffff", "#e03b3b"]],
  ["colorScaleRwg", ["#e03b3b", "#ffffff", "#45ba6f"]],
  ["colorScaleBwr", ["#3579c9", "#ffffff", "#e03b3b"]],
  ["colorScaleRwb", ["#e03b3b", "#ffffff", "#3579c9"]],
  ["colorScaleWr", ["#ffffff", "#e03b3b"]],
  ["colorScaleRw", ["#e03b3b", "#ffffff"]],
  ["colorScaleGw", ["#45ba6f", "#ffffff"]],
  ["colorScaleWg", ["#ffffff", "#45ba6f"]],
  ["colorScaleGy", ["#45ba6f", "#ffca00"]],
  ["colorScaleYg", ["#ffca00", "#45ba6f"]],
];

export const iconSetGroups: Array<[string, string[]]> = [
    [
      "Directional",
      [
        "iconSetThreeArrowsColored",
        "iconSetThreeArrowsGray",
        "iconSet3Triangles",
        "iconSetFourArrowsGray",
        "iconSetFourArrowsColored",
        "iconSetFiveArrowsGray",
        "iconSetFiveArrowsColored",
      ],
    ],
    [
      "Shapes",
      [
        "iconSetThreeTrafficLightsUnRimmed",
        "iconSetThreeTrafficLightsRimmed",
        "iconSetThreeSigns",
        "iconSetFourTrafficLights",
        "iconSetFourRedToBlack",
      ],
    ],
    [
      "Indicators",
      [
        "iconSetThreeSymbolsCircled",
        "iconSetThreeSymbolsUnCircled",
        "iconSetThreeFlags",
      ],
    ],
    [
      "Ratings",
      [
        "iconSetThreeStars",
        "iconSetFourRatings",
        "iconSetFiveQuarters",
        "iconSetFiveRatings",
        "iconSetFiveBoxes",
      ],
    ],
  ];
