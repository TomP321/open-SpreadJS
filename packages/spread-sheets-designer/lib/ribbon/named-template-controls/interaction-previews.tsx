import type { NamedTemplatePreview } from "./preview-glyphs.tsx";

export const interactionPreviews: NamedTemplatePreview[] = [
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
      [
        "Email Address",
        "Email",
        <div key="p">
          {[
            "\u2500\u2500\u2500\u2500",
            "\u2500\u2500\u2500\u2500",
            "\u2500\u2500\u2500\u2500",
          ].map((v, i) => (
            <div
              key={i}
              style={{
                color: "#2e74c9",
                textDecoration: "underline",
                fontSize: 7,
                lineHeight: "10px",
              }}
            >
              {v}
            </div>
          ))}
        </div>,
      ],
      [
        "Active Row",
        "Active Row",
        <div key="p">
          {[0, 1, 2, 3].map((i) => (
            <div
              key={i}
              style={{
                height: 8,
                marginBottom: 1,
                background: i === 1 ? "#c5ddf5" : "#ffffff",
                border: i === 1 ? "1px solid #6b9fd8" : "1px solid #ececec",
              }}
            />
          ))}
        </div>,
      ],
      [
        "Hover Row",
        "Hover Row",
        <div key="p">
          {[0, 1, 2, 3].map((i) => (
            <div
              key={i}
              style={{
                height: 8,
                marginBottom: 1,
                background: i === 2 ? "#eaf1f9" : "#ffffff",
                border: "1px solid #ececec",
              }}
            />
          ))}
        </div>,
      ],
      [
        "Crosshair",
        "Crosshair",
        <div key="p" style={{ position: "relative", height: 40 }}>
          {[0, 1, 2, 3].map((i) => (
            <div
              key={i}
              style={{
                height: 8,
                marginBottom: 1,
                background: "#fff",
                border: "1px solid #ececec",
              }}
            />
          ))}
          <div
            style={{
              position: "absolute",
              top: 0,
              bottom: 0,
              left: "40%",
              width: 12,
              background: "#eaf1f9",
            }}
          />
        </div>,
      ],
];
