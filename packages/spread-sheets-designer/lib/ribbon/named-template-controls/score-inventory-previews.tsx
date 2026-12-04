import type { NamedTemplatePreview } from "./preview-glyphs.tsx";

export const scoreInventoryPreviews: NamedTemplatePreview[] = [
      [
        "Due Date",
        "2020-06-15",
        <div key="p">
          {[
            "2020-06-15",
            "2024-08-20",
            "2025-12-01",
            "2028-03-15",
            "2036-07-10",
          ].map((dt, i) => (
            <div
              key={i}
              style={{
                background: [
                  "#f2b8a0",
                  "#fbe3a1",
                  "#bfe6c4",
                  "#bfe6c4",
                  "#bfe6c4",
                ][i],
                fontSize: 7,
                textAlign: "center",
                height: 9,
                lineHeight: "9px",
              }}
            >
              {dt}
            </div>
          ))}
        </div>,
      ],
      [
        "Grade Score",
        "95",
        <div key="p">
          {[
            ["95", "#c9ecc4"],
            ["82", "#c9ecc4"],
            ["74", "#fbe3a1"],
            ["65", "#fbe3a1"],
            ["55", "#f2b8a0"],
          ].map(([v, c], i) => (
            <div
              key={i}
              style={{
                background: c,
                fontSize: 7,
                textAlign: "center",
                height: 9,
                lineHeight: "9px",
              }}
            >
              {v}
            </div>
          ))}
        </div>,
      ],
      [
        "Inventory Level",
        "50",
        <div key="p">
          {[
            ["50", "#fbe3a1"],
            ["200", "#f7cf9f"],
            ["600", "#c9ecc4"],
            ["80", "#f2e5b3"],
            ["350", "#f7cf9f"],
          ].map(([v, c], i) => (
            <div
              key={i}
              style={{
                background: c,
                fontSize: 7,
                textAlign: "right",
                height: 9,
                lineHeight: "9px",
                paddingRight: 3,
              }}
            >
              {v}
            </div>
          ))}
        </div>,
      ],
];
