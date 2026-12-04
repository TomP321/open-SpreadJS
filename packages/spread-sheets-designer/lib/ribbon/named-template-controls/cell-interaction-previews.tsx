import type { NamedTemplatePreview } from "./preview-glyphs.tsx";

export const cellInteractionPreviews: NamedTemplatePreview[] = [
      [
        "Heat Map",
        "Heat Map",
        <div
          key="p"
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(4, 1fr)",
            gap: 1,
          }}
        >
          {[
            "#3579c9",
            "#9dc3e6",
            "#3579c9",
            "#e8eef6",
            "#9dc3e6",
            "#e8eef6",
            "#f2b8a0",
            "#9dc3e6",
            "#e8eef6",
            "#f2b8a0",
            "#e03b3b",
            "#f2b8a0",
            "#9dc3e6",
            "#e8eef6",
            "#f2b8a0",
            "#9dc3e6",
          ].map((c, i) => (
            <span key={i} style={{ background: c, height: 8 }} />
          ))}
        </div>,
      ],
      [
        "Editable Field",
        "Editable Field",
        <div key="p">
          <div
            style={{ border: "1px solid #8cb4e2", height: 9, marginBottom: 3 }}
          />
          <div
            style={{ border: "1px solid #8cb4e2", height: 9, marginBottom: 3 }}
          />
          <div style={{ border: "1px solid #d0d0d0", height: 9 }} />
        </div>,
      ],
      [
        "Top/Bottom",
        "Top/Bottom",
        <div key="p">
          {["#f2b8a0", "#fbe3a1", "#c9ecc4", "#e8eef6"].map((c, i) => (
            <div
              key={i}
              style={{
                height: 8,
                background: `linear-gradient(90deg, ${c} 30%, #ffffff 30%)`,
              }}
            />
          ))}
        </div>,
      ],
      [
        "Duplicate Check",
        "Duplicate Check",
        <div
          key="p"
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(3, 1fr)",
            gap: 1,
          }}
        >
          {[
            "#e8eef6",
            "#f2b8a0",
            "#e8eef6",
            "#f2b8a0",
            "#e8eef6",
            "#e8eef6",
            "#e8eef6",
            "#e8eef6",
            "#f2b8a0",
          ].map((c, i) => (
            <span key={i} style={{ background: c, height: 9 }} />
          ))}
        </div>,
      ],
];
