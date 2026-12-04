import type { NamedTemplatePreview } from "./preview-glyphs.tsx";
import { td, bar } from "./preview-glyphs.tsx";

export const financialPreviews: NamedTemplatePreview[] = [
      [
        "Financial Amount",
        "12,500.50",
        <div key="p">
          {td("12,500.50")}
          {td("-3,200.75", "#c00000")}
          {td("8,900.00")}
          {td("-1,500.25", "#c00000")}
          {td("45,000.00")}
        </div>,
      ],
      [
        "Growth Rate",
        "12.50%",
        <div key="p">
          {td("12.50%", "#2e9e3f")}
          {td("-5.00%", "#c00000")}
          {td("32.00%", "#2e9e3f")}
          {td("-15.00%", "#c00000")}
          {td("8.00%", "#2e9e3f")}
        </div>,
      ],
      [
        "Budget Variance",
        "+5,000.00",
        <div key="p">
          {bar(34, "#a1dcb6", "+5,000.00")}
          {bar(26, "#f7c5c0", "-2,500.00")}
          {bar(10, "#f2e5b3", "0.00")}
          {bar(22, "#a1dcb6", "+8,000.00")}
          {bar(12, "#f7c5c0", "-1,200.00")}
        </div>,
      ],
      [
        "Currency",
        "$1,299.99",
        <div key="p">
          {td("$1,299.99")}
          {td("$49.99")}
          {td("$899.00")}
          {td("$2,500.00")}
          {td("$150.50")}
        </div>,
      ],
      [
        "Accounting",
        "$ 15,000.00",
        <div key="p">
          {td("$  15,000.00")}
          {td("$   (7,500.00)", "#c00000")}
          {td("$         -")}
          {td("$  25,000.00")}
          {td("$   (3,200.00)", "#c00000")}
        </div>,
      ],
];
