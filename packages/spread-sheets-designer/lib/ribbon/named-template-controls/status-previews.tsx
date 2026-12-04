import type { NamedTemplatePreview } from "./preview-glyphs.tsx";
import { bar } from "./preview-glyphs.tsx";

export const statusPreviews: NamedTemplatePreview[] = [
      [
        "Workflow Status",
        "Completed",
        <div key="p">
          {["#c9ecc4", "#b9ddf7", "#e7e7e7", "#f7c5c0", "#c9ecc4"].map(
            (c, i) => (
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
                {
                  [
                    "Completed",
                    "In Progress",
                    "Not Started",
                    "Blocked",
                    "Completed",
                  ][i]
                }
              </div>
            ),
          )}
        </div>,
      ],
      [
        "Completion Bar",
        "100%",
        <div key="p">
          {bar(70, "#7fb2e5", "100%", true)}
          {bar(52, "#a6c9ee", "75%", true)}
          {bar(36, "#c2d9f2", "50%", true)}
          {bar(22, "#d8e8f7", "25%", true)}
          {bar(4, "#ececec", "0%", true)}
        </div>,
      ],
      [
        "Priority Level",
        "High",
        <div key="p">
          {[
            ["High", "#f2b8a0"],
            ["Medium", "#fbe3a1"],
            ["Low", "#bfe6c4"],
            ["High", "#f2b8a0"],
            ["Medium", "#fbe3a1"],
          ].map(([t, c], i) => (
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
              {t}
            </div>
          ))}
        </div>,
      ],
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
      [
        "Star Rating",
        "\u2605\u2605\u2605",
        <div
          key="p"
          style={{ fontSize: 9, color: "#8cb4e2", letterSpacing: 2 }}
        >
          {"\u2605\u2605\u2605\u2606\u2606"}
          <div>{"\u2605\u2605\u2606\u2606\u2606"}</div>
          <div>{"\u2605\u2606\u2606\u2606\u2606"}</div>
        </div>,
      ],
      [
        "Yes/No Toggle",
        "Yes",
        <div key="p" style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
          <span
            style={{
              background: "#7fb2e5",
              color: "#fff",
              borderRadius: 7,
              fontSize: 6,
              padding: "1px 7px",
            }}
          >
            Yes
          </span>
          <span
            style={{
              background: "#d6d6d6",
              borderRadius: 7,
              fontSize: 6,
              padding: "1px 7px",
            }}
          >
            No
          </span>
          <span
            style={{
              background: "#7fb2e5",
              color: "#fff",
              borderRadius: 7,
              fontSize: 6,
              padding: "1px 7px",
            }}
          >
            Yes
          </span>
          <span
            style={{
              background: "#d6d6d6",
              borderRadius: 7,
              fontSize: 6,
              padding: "1px 7px",
            }}
          >
            No
          </span>
        </div>,
      ],
];
