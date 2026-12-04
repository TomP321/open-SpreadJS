import type { IButtonGroup } from "../types.ts";
import { c, dir, dropdown, group } from "./builders.ts";

export const clipboardGroup: IButtonGroup = {
  label: "Clipboard",
  thumbnailClass: "ribbon-thumbnail-clipboard",
  thumbnailGroupId: "ribbon-thumbnail-clipboard",
  commandGroup: {
    children: [
      dropdown("pasteAll", [
        group({ commandName: "PasteGroup" }, [
          c("pasteAll"),
          c("pasteFormulas"),
          c("pasteFormulasAndFormatting"),
          c("pasteFormulaAndNumberFormat"),
          c("pasteKeepSourceFormatting"),
          c("pasteNoBorders"),
          c("pasteColumnWidth"),
          c("pasteTranspose"),
        ]),
        group({ commandName: "PasteValueGroup" }, [
          c("pasteValues"),
          c("pasteValuesAndFormatting"),
          c("pasteValueAndNumberFormat"),
          c("pasteValueAndSourceFormat"),
        ]),
        group({ commandName: "OtherPasteGroup" }, [
          c("pasteFormatting"),
          c("pasteLink"),
          c("pasteLinkedPicture"),
        ]),
        { type: "separator" },
        c("openPasteSpecialDialog"),
      ]),
      dir("vertical", [c("cut"), c("copy"), c("formatPainter")]),
    ],
  },
};
