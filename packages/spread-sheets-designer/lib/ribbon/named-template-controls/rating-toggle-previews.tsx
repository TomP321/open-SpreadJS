import type { NamedTemplatePreview } from "./preview-glyphs.tsx";

export const ratingTogglePreviews: NamedTemplatePreview[] = [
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
