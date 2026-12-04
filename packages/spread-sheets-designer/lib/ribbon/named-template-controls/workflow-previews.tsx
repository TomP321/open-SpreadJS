import type { NamedTemplatePreview } from "./preview-glyphs.tsx";
import { bar } from "./preview-glyphs.tsx";

export const workflowPreviews: NamedTemplatePreview[] = [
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
];
