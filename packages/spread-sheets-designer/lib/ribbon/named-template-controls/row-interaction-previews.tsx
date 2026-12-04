import type { NamedTemplatePreview } from "./preview-glyphs.tsx";

export const rowInteractionPreviews: NamedTemplatePreview[] = [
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
