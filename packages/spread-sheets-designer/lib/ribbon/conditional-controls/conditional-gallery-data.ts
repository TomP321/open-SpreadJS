export const dataBarColors: Array<[string, string, string]> = [
  // [name, solid, gradient-inner] - the preset tiles of the reference: Blue, Green, Red, Orange, Light Blue and a
  // pink tile for the "Purple" preset (the rule itself still carries the named colour).
  ["Blue", "#476ccf", "#a9bde8"],
  ["Green", "#24c05a", "#a7e5bd"],
  ["Red", "#ff5152", "#ffb3b3"],
  ["Orange", "#ffa802", "#ffdc99"],
  ["Light Blue", "#0194ff", "#99d4ff"],
  ["Purple", "#ff00a2", "#ff99d9"],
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
