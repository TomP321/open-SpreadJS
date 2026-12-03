/* eslint-disable @typescript-eslint/no-explicit-any */
/*
 * TASK 7: Page Layout ribbon commands must write through the model
 * (sheet.printInfo(), page breaks, sheet.backgroundImage) and the ribbon state
 * must read it back — nothing may live in a Designer-local store.
 */
import { beforeEach, describe, expect, it } from "vitest";
import { GC } from "@mescius/spread-sheets";
import { applyBuiltin, commandEnabled } from "../lib/commands/actions.ts";
import { Designer } from "../lib/designer.ts";
import { applyPageSetupDraft, pageSetupDraft } from "../lib/page-setup.ts";
import { DefaultConfig } from "../lib/config.ts";

function makeDesigner(): { d: any; sheet: any; workbook: any } {
  const workbook = new (GC as any).Spread.Sheets.Workbook();
  const sheet = workbook.getActiveSheet();
  const d: any = Object.assign(Object.create(Designer.prototype), {
    gc: GC,
    workbook,
    getWorkbook: () => workbook,
    invalidate: () => undefined,
    _pageSetupSynced: new WeakSet(),
    // TASK 110 ribbon-state checks go through getCommandState → getCommand → this.config, and
    // executeCommand records the command in this.recent-commands list.
    config: DefaultConfig,
    _recentCommands: [],
    subscribers: new Set(),
  });
  return { d, sheet, workbook };
}

describe("Page Layout commands write through printInfo", () => {
  let d: any, sheet: any;
  beforeEach(() => {
    ({ d, sheet } = makeDesigner());
  });
  const pi = () => sheet.printInfo();

  it("Scale to Fit combos update fitPagesWide/Tall and zoomFactor", () => {
    // Trial (TASK 75 sweep): bare executes are ignored — the ribbon combos apply the
    // selection through their property name.
    applyBuiltin(d, "fitPageWidth", { value: "2 pages" });
    expect(pi().fitPagesWide()).toBe(-1);
    applyBuiltin(d, "fitPageWidth", {
      propertyName: "fitPageWidth",
      value: "2 pages",
    });
    expect(pi().fitPagesWide()).toBe(2);
    applyBuiltin(d, "fitPageWidth", {
      propertyName: "fitPageWidth",
      value: "Automatic",
    });
    expect(pi().fitPagesWide()).toBe(-1);
    applyBuiltin(d, "fitPageTall", {
      propertyName: "fitPageTall",
      value: "1 page",
    });
    expect(pi().fitPagesTall()).toBe(1);
    applyBuiltin(d, "fitPageScale", {
      propertyName: "fitPageScale",
      value: 85,
    });
    expect(pi().zoomFactor()).toBeCloseTo(0.85);
  });

  it("Orientation, margins and paper size update printInfo", () => {
    applyBuiltin(d, "orientationLandscape");
    expect(pi().orientation()).toBe(2);
    applyBuiltin(d, "orientationPortrait");
    expect(pi().orientation()).toBe(1);
    // TASK 135: the official has no marginWide/... or paperA4 commands — the presets are
    // picked through the marginSelector/paperKindSelector template rows (args.value).
    expect(() => applyBuiltin(d, "marginSelector")).not.toThrow();
    expect(pi().margin().left).toBe(70); // bare execute is a no-op: Normal stays
    applyBuiltin(d, "marginSelector", { value: "Wide" });
    expect(pi().margin()).toEqual({
      top: 100,
      bottom: 100,
      left: 100,
      right: 100,
      header: 50,
      footer: 50,
    });
    applyBuiltin(d, "marginSelector", { value: "Narrow" });
    expect(pi().margin().left).toBe(25);
    applyBuiltin(d, "marginSelector", { value: "Normal" });
    expect(pi().margin().left).toBe(70);
    applyBuiltin(d, "paperKindSelector", { value: "A4" });
    expect(pi().paperSize().kind()).toBe(9);
    applyBuiltin(d, "paperKindSelector", { value: "Legal" });
    expect(pi().paperSize().kind()).toBe(5);
    expect(pi().paperSize().width()).toBe(850);
  });

  it("Set/Clear Print Area writes the range and the Print_Area defined name", () => {
    sheet.setValue(1, 1, "a");
    sheet.setSelection(1, 1, 3, 4);
    expect(commandEnabled(d, "clearPrintArea")).toBe(false);
    applyBuiltin(d, "setPrintArea");
    expect([
      pi().rowStart(),
      pi().columnStart(),
      pi().rowEnd(),
      pi().columnEnd(),
    ]).toEqual([1, 1, 3, 4]);
    const name = sheet.getCustomName("Print_Area");
    expect(
      String(
        (
          name as { _formulaText?: () => string } | undefined
        )?._formulaText?.() ?? "",
      ),
    ).toContain("$B$2:$E$4");
    // The trial persists the print area with the sheet, through this name.
    expect(JSON.stringify(sheet.toJSON())).toMatch(/Print_Area/);
    expect(commandEnabled(d, "clearPrintArea")).toBe(true);
    applyBuiltin(d, "clearPrintArea");
    expect(pi().rowStart()).toBe(-1);
    expect(sheet.getCustomName("Print_Area")).toBeFalsy();
  });

  it("Print Gridlines / Print Headings / PrintLineVisible toggle printInfo and the sheet", () => {
    expect(pi().showGridLine()).toBe(false);
    applyBuiltin(d, "pageLayoutPrintGridlines");
    expect(pi().showGridLine()).toBe(true);
    applyBuiltin(d, "pageLayoutPrintGridlines");
    expect(pi().showGridLine()).toBe(false);
    // Inherit (0) behaves as checked in the ribbon, so the first click hides.
    applyBuiltin(d, "pageLayoutPrintHeadings");
    expect(pi().showRowHeader()).toBe(1);
    expect(pi().showColumnHeader()).toBe(1);
    applyBuiltin(d, "pageLayoutPrintHeadings");
    expect(pi().showRowHeader()).toBe(2);
    expect(sheet.isPrintLineVisible()).toBe(false);
    applyBuiltin(d, "printLineVisible");
    expect(sheet.isPrintLineVisible()).toBe(true);
  });

  it("Background Repeat / Over Content toggle the sheet background options", () => {
    // Without a background the toggles are no-ops (the trial disables them too).
    applyBuiltin(d, "worksheetBackgroundRepeat");
    applyBuiltin(d, "worksheetBackgroundOverContent");
    sheet.backgroundImage("data:image/png;base64,AAAA", {});
    applyBuiltin(d, "worksheetBackgroundRepeat");
    expect(sheet.getBackgroundImageInfo().option.layout).toBe("repeat");
    applyBuiltin(d, "worksheetBackgroundRepeat");
    expect(sheet.getBackgroundImageInfo().option.layout).toBe("none");
    applyBuiltin(d, "worksheetBackgroundOverContent");
    expect(sheet.getBackgroundImageInfo().option.paintOrder).toBe(
      "over-content",
    );
    expect(sheet.backgroundImage()).toBe("data:image/png;base64,AAAA");
  });

  it("Breaks menu inserts, removes and resets manual page breaks", () => {
    sheet.setSelection(2, 3, 1, 1);
    applyBuiltin(d, "insertPageBreak");
    expect(sheet.getRowPageBreak(2)).toBe(true);
    expect(sheet.getColumnPageBreak(3)).toBe(true);
    // The trial leaves the print lines off; they show only via the PrintLineVisible checkbox.
    expect(sheet.isPrintLineVisible()).toBe(false);
    applyBuiltin(d, "printLineVisible");
    expect(sheet.isPrintLineVisible()).toBe(true);
    expect(commandEnabled(d, "removePageBreak")).toBe(true);
    expect(commandEnabled(d, "resetAllPageBreaks")).toBe(true);
    applyBuiltin(d, "removePageBreak");
    expect(sheet.getRowPageBreak(2)).toBe(false);
    expect(sheet.getColumnPageBreak(3)).toBe(false);
    sheet.setRowPageBreak(5, true);
    sheet.setColumnPageBreak(7, true);
    applyBuiltin(d, "resetAllPageBreaks");
    expect(sheet.getRowPageBreak(5)).toBe(false);
    expect(sheet.getColumnPageBreak(7)).toBe(false);
    // TASK 160 (live trial probe): the trial keeps Remove/Reset enabled even with NO breaks
    // (running them is a no-op); only Insert is gated at the origin.
    expect(commandEnabled(d, "resetAllPageBreaks")).toBe(true);
    expect(commandEnabled(d, "removePageBreak")).toBe(true);
    applyBuiltin(d, "removePageBreak"); // no-op without a break, like the trial
    applyBuiltin(d, "resetAllPageBreaks");
    expect(sheet.getRowPageBreak(2)).toBe(false);
    // At the origin there is nothing to break before (the trial disables Insert).
    sheet.setSelection(0, 0, 1, 1);
    expect(commandEnabled(d, "insertPageBreak")).toBe(false);
  });

  it("printInfo changes round-trip through the undo snapshot (toJSON/fromJSON)", () => {
    applyBuiltin(d, "orientationLandscape");
    applyBuiltin(d, "marginSelector", { value: "Wide" });
    const json = JSON.parse(JSON.stringify(sheet.toJSON()));
    expect(json.printInfo).toBeTruthy();
    applyBuiltin(d, "orientationPortrait");
    sheet.fromJSON(json);
    expect(sheet.printInfo().orientation()).toBe(2);
    expect(sheet.printInfo().margin().top).toBe(100);
  });
});

describe("Page Setup dialog draft reaches the model", () => {
  let d: any, sheet: any;
  beforeEach(() => {
    ({ d, sheet } = makeDesigner());
  });

  it("Print Titles writes repeat row/column bounds into printInfo", () => {
    applyPageSetupDraft(sheet, {
      ...pageSetupDraft(sheet),
      printArea: "$B$2:$D$4",
      repeatRows: "$1:$2",
      repeatColumns: "$A:$C",
    });
    const pi = sheet.printInfo();
    expect([pi.repeatRowStart(), pi.repeatRowEnd()]).toEqual([0, 1]);
    expect([pi.repeatColumnStart(), pi.repeatColumnEnd()]).toEqual([0, 2]);
    const back = pageSetupDraft(sheet);
    expect(back.repeatRows).toBe("$1:$2");
    expect(back.repeatColumns).toBe("$A:$C");
    expect(back.printArea).toBe("$B$2:$D$4");
  });

  it("showPageSetup submits the edited draft back into printInfo", () => {
    d.showDialog = (name: string, data: any, callback: any) => {
      expect(name).toBe("pageSetupDialog");
      callback({
        ...data,
        draft: {
          ...data.draft,
          orientation: 2,
          repeatRows: "$2:$3",
          printGridlines: true,
        },
      });
    };
    Designer.prototype.showPageSetup.call(d, "print");
    const pi = sheet.printInfo();
    expect(pi.orientation()).toBe(2);
    expect([pi.repeatRowStart(), pi.repeatRowEnd()]).toEqual([1, 2]);
    expect(pi.showGridLine()).toBe(true);
  });
});

/*
 * TASK 110 (measured on the trial through the Page Setup / Print Titles dialog, typing into the
 * fields and reading printInfo() back after OK): the two repeat fields accept more than their own
 * axis, and the trial stores a core Range, so several inputs land on the trial's "all" marker
 * [-1, -3] (which the dialog renders as `$1:$1048576`).
 */
describe("TASK 110: Print Titles field semantics match the trial", () => {
  let d: any, sheet: any;
  beforeEach(() => {
    ({ d, sheet } = makeDesigner());
  });
  const apply = (repeatRows: string, repeatColumns: string): number[] => {
    applyPageSetupDraft(sheet, {
      ...pageSetupDraft(sheet),
      repeatRows,
      repeatColumns,
    });
    const pi = sheet.printInfo();
    return [
      pi.repeatRowStart(),
      pi.repeatRowEnd(),
      pi.repeatColumnStart(),
      pi.repeatColumnEnd(),
    ];
  };

  it("rows field: row ranges, cell ranges, sheet prefixes, reversed ranges", () => {
    expect(apply("3:4", "")).toEqual([2, 3, -1, -1]);
    expect(apply("$3:$4", "")).toEqual([2, 3, -1, -1]);
    expect(apply("1:2", "")).toEqual([0, 1, -1, -1]);
    expect(apply("A1:B4", "")).toEqual([0, 3, -1, -1]);
    expect(apply("A1", "")).toEqual([0, 0, -1, -1]);
    expect(apply("Data!$3:$4", "")).toEqual([2, 3, -1, -1]);
    // The trial sorts a reversed range instead of rejecting it ($2:$4).
    expect(apply("4:2", "")).toEqual([1, 3, -1, -1]);
  });

  it("columns field: column ranges, cell ranges, reversed ranges", () => {
    expect(apply("", "$C:$D")).toEqual([-1, -1, 2, 3]);
    expect(apply("", "C:D")).toEqual([-1, -1, 2, 3]);
    expect(apply("", "B2:C3")).toEqual([-1, -1, 1, 2]);
    expect(apply("", "$B$2:$C$3")).toEqual([-1, -1, 1, 2]);
    expect(apply("", "B$2")).toEqual([-1, -1, 1, 1]);
    expect(apply("", "Data!C:D")).toEqual([-1, -1, 2, 3]);
    expect(apply("", "D:C")).toEqual([-1, -1, 2, 3]);
  });

  it("both fields apply together", () => {
    expect(apply("1:2", "C:D")).toEqual([0, 1, 2, 3]);
  });

  it("wrong-axis ranges land on the trial marker [-1, -3]", () => {
    expect(apply("", "$2:$2")).toEqual([-1, -1, -1, -3]);
    expect(apply("$C:$D", "")).toEqual([-1, -3, -1, -1]);
  });

  it("a range covering the whole sheet extent folds into the same marker, partial ones do not", () => {
    expect(apply("$1:$1048576", "")).toEqual([-1, -3, -1, -1]);
    expect(apply("1:1048576", "")).toEqual([-1, -3, -1, -1]);
    expect(apply("A1:XFD1048576", "")).toEqual([-1, -3, -1, -1]);
    expect(apply("", "$A:$XFD")).toEqual([-1, -1, -1, -3]);
    // Partial ranges keep their own bounds.
    expect(apply("1:1000", "")).toEqual([0, 999, -1, -1]);
    expect(apply("$2:$1048576", "")).toEqual([1, 1048575, -1, -1]);
  });

  it("the marker and the stored bounds render back into the fields exactly like the trial", () => {
    applyPageSetupDraft(sheet, {
      ...pageSetupDraft(sheet),
      repeatRows: "",
      repeatColumns: "$2:$2",
    });
    expect(pageSetupDraft(sheet).repeatColumns).toBe("$1:$1048576");
    applyPageSetupDraft(sheet, {
      ...pageSetupDraft(sheet),
      repeatColumns: "",
      repeatRows: "$C:$D",
    });
    expect(pageSetupDraft(sheet).repeatRows).toBe("$1:$1048576");
    applyPageSetupDraft(sheet, {
      ...pageSetupDraft(sheet),
      repeatRows: "",
      repeatColumns: "B2:C3",
    });
    expect(pageSetupDraft(sheet).repeatColumns).toBe("$B:$C");
    applyPageSetupDraft(sheet, {
      ...pageSetupDraft(sheet),
      repeatRows: "4:2",
      repeatColumns: "",
    });
    expect(pageSetupDraft(sheet).repeatRows).toBe("$2:$4");
  });

  it("single tokens, junk and out-of-sheet ranges are rejected (both pairs back to -1)", () => {
    expect(apply("", "D")).toEqual([-1, -1, -1, -1]);
    expect(apply("C", "")).toEqual([-1, -1, -1, -1]);
    expect(apply("1", "")).toEqual([-1, -1, -1, -1]);
    expect(apply("junk", "junk:more")).toEqual([-1, -1, -1, -1]);
    expect(apply("$1:$1048577", "")).toEqual([-1, -1, -1, -1]);
    expect(apply("", "A:XFE")).toEqual([-1, -1, -1, -1]);
  });

  it('background group: no background = Repeat checked and both boxes disabled, button is "Background"', () => {
    const state = (name: string) =>
      (
        Designer.prototype.getCommandState as (
          this: unknown,
          name: string,
        ) => any
      ).call(d, name);
    expect(state("worksheetBackgroundRepeat").checked).toBe(true);
    expect(state("worksheetBackgroundOverContent").checked).toBe(false);
    // TASK 135 (both-sides battery): the official's PUBLIC getState answers
    // enabled=TRUE for the two Background checkboxes even with no background; the trial
    // greys them through a separate DOM signal (aria-disabled), which our model carries as
    // `uiDisabled`. So the correct parity assertion is enabled=true + uiDisabled=true
    // (the ribbon disables a control when either enabled===false OR uiDisabled===true).
    expect(state("worksheetBackgroundRepeat").enabled).toBe(true);
    expect(state("worksheetBackgroundOverContent").enabled).toBe(true);
    expect(state("worksheetBackgroundRepeat").uiDisabled).toBe(true);
    expect(state("worksheetBackgroundOverContent").uiDisabled).toBe(true);
    expect(state("worksheetBackground").visible).toBe(true);
    expect(state("deleteWorksheetBackground").visible).toBe(false);
  });

  it('background group: a background enables the boxes, follows the model and swaps in "Delete Background"', () => {
    const state = (name: string) =>
      (
        Designer.prototype.getCommandState as (
          this: unknown,
          name: string,
        ) => any
      ).call(d, name);
    sheet.backgroundImage("data:image/png;base64,AAAA", {
      layout: "none",
      paintOrder: "normal",
    });
    expect(state("worksheetBackgroundRepeat").checked).toBe(false);
    expect(state("worksheetBackgroundOverContent").checked).toBe(false);
    expect(state("worksheetBackgroundRepeat").enabled).toBe(true);
    expect(state("worksheetBackground").visible).toBe(false);
    expect(state("deleteWorksheetBackground").visible).toBe(true);
    applyBuiltin(d, "worksheetBackgroundRepeat");
    applyBuiltin(d, "worksheetBackgroundOverContent");
    expect(sheet.getBackgroundImageInfo().option.layout).toBe("repeat");
    expect(sheet.getBackgroundImageInfo().option.paintOrder).toBe(
      "over-content",
    );
    expect(state("worksheetBackgroundRepeat").checked).toBe(true);
    expect(state("worksheetBackgroundOverContent").checked).toBe(true);
    // (the real Designer constructor attaches `execute` to every commandMap entry, so the ribbon
    // button goes executeCommand → executeBuiltin → the same builtin case; the fake calls it directly)
    applyBuiltin(d, "deleteWorksheetBackground");
    expect(sheet.backgroundImage()).toBeFalsy();
    expect(state("worksheetBackground").visible).toBe(true);
    expect(state("deleteWorksheetBackground").visible).toBe(false);
  });
});

describe("Theme galleries apply through the public theme API", () => {
  let d: any, sheet: any, workbook: any;
  beforeEach(() => {
    ({ d, sheet, workbook } = makeDesigner());
    workbook.addSheet(1);
  });

  it("Themes applies the whole named theme like the trial (colours and fonts)", () => {
    d.applyWorkbookTheme("Civic");
    for (const candidate of workbook.sheets) {
      const theme = candidate.currentTheme();
      expect(theme.name()).toBe("Civic");
      expect(theme.colors().name()).toBe("Civic");
      expect(theme.font().name()).toBe("Georgia"); // Civic's own font scheme
    }
    // The sheet JSON keeps the plain built-in name, not a custom record.
    expect(sheet.toJSON().theme).toBe("Civic");
    // Cells referencing theme colours now resolve through the new palette.
    expect(sheet._themePalette()["accent 1"]).toBe(
      sheet.currentTheme().colors().getColor("Accent 1"),
    );
  });

  it("Colors replaces the colour scheme and keeps the current font scheme", () => {
    d.applyWorkbookTheme("Civic");
    d.applyThemeColors("Aspect");
    const theme = sheet.currentTheme();
    expect(theme.name()).toBe("custom-theme");
    expect(theme.colors().name()).toBe("Aspect");
    // The shared built-in scheme instances are never mutated.
    expect((GC as any).Spread.Sheets.ThemeColors.Aspect).toBeTruthy();
    // The Colours gallery patches colours only: the theme's font scheme stays.
    expect(theme.font().name()).toBe("Georgia");
  });

  it("Fonts replaces the font scheme on every sheet", () => {
    d.applyThemeFonts("Office");
    for (const candidate of workbook.sheets) {
      const theme = candidate.currentTheme();
      expect(theme.name()).toBe("custom-theme");
      expect(theme.font().name()).toBe("Office");
    }
  });
});

describe("Print button", () => {
  it("Designer.print delegates to the workbook print pipeline", () => {
    const { d, workbook } = makeDesigner();
    let called = 0;
    Object.defineProperty(workbook, "print", {
      value: () => {
        called++;
      },
      configurable: true,
    });
    d.print();
    expect(called).toBe(1);
  });
});
