/*
 * TASK 157 item 2 — the trial's sheet-reference quoting rule.
 *
 * Battery `.probe/t157/k4j-quoting-clean.mjs`: for every name below the trial page renamed a
 * sheet to that name (the accepted name is re-read to be sure the trial did not reject it), wrote
 * `='<name>'!A1` through the public API and read `getFormula` back. QUOTED is the set the trial
 * re-rendered with the quotes KEPT, PLAIN the set where it dropped them; the same names are then
 * checked through `setFormula("=name!A1")` + `getFormula` on our build, so both the decision and
 * the spelling are pinned. 345 quoted + 301 unquoted names.
 */
import { describe, expect, it } from 'vitest';
import { GC } from '../lib/main.ts';
import { needsSheetQuotes } from '../lib/calc/sheet-name.ts';

const QUOTED = [
  "1","7","9","9999","123456","999999","1000002","1000010","1048576","1048577","1048578","1234567",
  "9999999","12345678","123456789","Q7","A_1","S_1","R1C1X","c1","r1","_1","ZZ999","AAA1","R1","C1",
  "RC","Q_7","q7","s1","AB12 ","A1.A2","R-1","A1","AB1","_Q7","R1C1","R1C1D","RC1","R_1","R1_","R1C",
  "R1C123","XFD1","1A","R7","C7","r1c1x","AA1","B22","R1C1R1C1","R2C3","Q_77","_7","_11","AA_1",
  "AB_1","X_1","A_12","_A1","AB_12","C_1","R_2","_R1","RC_1","1_","R1C1_","R1C_1","C1C1","R1C1A",
  "R1CC1","RC1RC1","R12C34","R1C123X","r_c1","A999","AA_12","AA999","AAA999","B1","B_1","B_12","B999",
  "BB1","BB_1","BB_12","BB999","BBB1","BBB999","C","C1_","C_12","C12_","C999","C1a","C1a1","CC1",
  "CC_1","CC_12","CC999","CCC1","CCC999","D1","D_1","D_12","D999","DD1","DD_1","DD_12","DD999","DDD1",
  "DDD999","ABC1","7_","A7","AB7","ABC7","_9999","9999_","A9999","AB9999","ABC9999","1048577_","R11",
  "R1A","R1_1","AR1","R12","_R12","R12_","R121","R12A","R12_1","AR12","_C1","C11","C1A","C1_1","AC1",
  "C12","_C12","C121","C12A","C12_1","AC12","R","Rc","Rc1","Rc_1","_r1","r1_","r11","r1A","r1_1",
  "Ar1","R1C11","R1C1_1","R1C12","R1C12_","R1C121","R1C12A","R1C12_1","R12C3","R12C3_","R12C31",
  "R12C3A","R12C3_1","RC1_","RC11","RC1A","RC1_1","ARC1","R1C_","R1CA","R1C1X_","R1C1X1","R1C1XA",
  "R1C1X_1","r1c1","r1c1_","r1c11","r1c1A","r1c1_1","A123456","A1000000","AB123456","AB_9","A_999999",
  "A__1","R1__1","R1_12","R_12","R1Q","R1R1","R9C9C9","R1234567","R123456","R1C1234567","C1Q","C1C",
  "CRC1","RCC1","C1RC1","R12345678901","C12345678901","R1C1C1","RR1","CR1","RZ1","1__","9_","R7_",
  "C7_","A_1.A2","R1C1.A2","A1.",".A1","AC_1","AD_1","AE_1","AZ_1","BA_1","BE_1","HE_1","QZ_9","AA_9",
  "BA_9","BE_9","RQ1","CQ1","RA1","CA1","RC11_1","R1C1_1_1","R1_1_1","C1_1_1","R1_C1","R11C11",
  "Sheet.","A.",".A","A1.B2","AB.","AB1.","Sheet1.","Q7.","_1.","RC.","A12345","A_123456","AB_123456",
  "R.","C.","r.","R123456_","C123456_","AC_9","AE_9","AZ_9","CA_9","CB_9","CZ_9","DA_9","EA_9","FA_9",
  "GA_9","HA_9","IA_9","JA_9","QA_9","QA_1","QB_9","QZ_1","RA_9","SA_9","TA_9","UA_9","VA_9","WA_9",
  "XA_9","1_999999","1_1234567","ABC123456","RZA1","R1Z","R1ZA1","R12R1","RC1R1","RC1ZA1","ABC.",
  "ABCD.","1.","12.","A1_.","R1C1.","ZZ9.","ZZ_9.","A_1.","123456_","A1234","A999999","A1000001",
  "C1234567","C12345678","C1234567890","C1b","C1BC","C1CA1","C2A","R1_999999","R1_9999999","R12_12",
  "RC12_12","R1C12_12","AAA123456","A1048570","A1048575","A1048576","A1000002","A1000010","A1001000",
  "A1000009","A1010000","B1000000","B1000001","Q1000000","AB1000000","ABC1000000","A100000",
  "R1_1_1_1","R1C1C12","R1234567890","R1A1","R1_1A1","R1C1A1","R1C1A1_1","R1C1XA1","RC1_1_1","R1Z1",
  "R2R2","R1R12","R12R12","R123R456","R1C1_2_3","R1C_1_1",
];
const PLAIN = [
  "S","AB","Sheet","_Q","x1y","Sheet_2","A1B","Q7Q","_Q7Q","SALES","Total7","East2","X1X","Sheet1",
  "Q7_","ABCD1","XFE1","Z9999999","A1A","A_1_1","R_1C_1","_R1C1","AAA_1","Sheet_1","Data_1","Total_1",
  "RCRC","ZZ_9","_AB1","_RC","_1_","S_1_","A1_","B2_","CCC_1","R_1C1","RCC","CRC","RCRC1","Q_7X","A",
  "A_","A12_","A1a","A1a1","AA","AA_","AA1_","AA12_","AA1a","AA1a1","AA_1_1","AAA","AAA_","AAA1_",
  "AAA_12","AAA12_","AAA1a","AAA1a1","AAA_1_1","AAAA","AAAA_","AAAA1","AAAA_1","AAAA1_","AAAA_12",
  "AAAA12_","AAAA999","AAAA1a","AAAA1a1","AAAA_1_1","B","B_","B1_","B12_","B1a","B1a1","B_1_1","BB",
  "BB_","BB1_","BB12_","BB1a","BB1a1","BB_1_1","BBB","BBB_","BBB_1","BBB1_","BBB_12","BBB12_","BBB1a",
  "BBB1a1","BBB_1_1","BBBB","BBBB_","BBBB1","BBBB_1","BBBB1_","BBBB_12","BBBB12_","BBBB999","BBBB1a",
  "BBBB1a1","BBBB_1_1","C_","C_1_1","CC","CC_","CC1_","CC12_","CC1a","CC1a1","CC_1_1","CCC","CCC_",
  "CCC1_","CCC_12","CCC12_","CCC1a","CCC1a1","CCC_1_1","CCCC","CCCC_","CCCC1","CCCC_1","CCCC1_",
  "CCCC_12","CCCC12_","CCCC999","CCCC1a","CCCC1a1","CCCC_1_1","D","D_","D1_","D12_","D1a","D1a1",
  "D_1_1","DD","DD_","DD1_","DD12_","DD1a","DD1a1","DD_1_1","DDD","DDD_","DDD_1","DDD1_","DDD_12",
  "DDD12_","DDD1a","DDD1a1","DDD_1_1","DDDD","DDDD_","DDDD1","DDDD_1","DDDD1_","DDDD_12","DDDD12_",
  "DDDD999","DDDD1a","DDDD1a1","DDDD_1_1","_1A","_7_","ABCD7","_7A","_9999_","ABCD9999","_9999A",
  "_1048577","_1048577_","A1048577","AB1048577","ABC1048577","ABCD1048577","_1048577A","RC_","RCA",
  "ARC","_R","R_","RA","AR","_Rc","Rc_","RcA","ARc","AR1C1","_R1C12","AR1C12","_R12C3","AR12C3",
  "_RC1","_R1C","AR1C","_R1C1X","AR1C1X","_r1c1","Ar1c1","_R_1C_1","R_1C_1_","R_1C_11","R_1C_1A",
  "R_1C_1_1","AR_1C_1","Sheet1_2","Data1","Total_7","ABC1DE","A_BC","AB_CD","AB_CD1","_1A1","A1_1A",
  "C_RC","A1234567","A1E5","YY_9","ZA_1","ABCD_1","A_1234567","_AA1","_A_1","_11A","A_1_2","AB_1_2",
  "A1_2","A1__2","R_1_1","RC_1_1","ZRC1","Q7__","AB1_","A_1_","Sheet1234567","Data1234567",
  "Total1234567","ABCDEFG1","ZA_9","ZZ_1","ZY_1","A123456_","A12345678","AB_1234567","YA_9","ZB_9",
  "ZC_9","A1_123456","A1_1234567","A1_999999","A1_9999999","ABC1234567","RQ1_","_A1_","A_123456_",
  "A123456789","A1234567890","AB1234567","AB12345678","Q1234567","Q12345678","A9999999","A10000000",
  "A100000000","A1111111","A11111111","A1999999","CA","AA123456789","A1048578","A1048579","A1048600",
  "A1049000","A1050000","A1060000","A1100000","A2000000","A3000000","A1200000","B1111111","B1234567",
  "Q1111111","AB1111111","ABC1111111","A1234560","A1234566","A1234568","A9999998","A10000001","RZ1_1",
  "RZ1A1","RZA1_1","R_1_12","R_12_1","A1_1_1","A1_12",
];

describe('TASK 157: sheet-reference quoting (trial-measured name table)', () => {
  it('quotes every name the trial quotes', () => {
    for (const name of QUOTED) expect(needsSheetQuotes(name), name).toBe(true);
  });

  it('leaves every name the trial leaves bare unquoted', () => {
    for (const name of PLAIN) expect(needsSheetQuotes(name), name).toBe(false);
  });

  it('round-trips the reference through setFormula/getFormula like the trial', () => {
    const book = new GC.Spread.Sheets.Workbook();
    const home = book.getSheet(0);
    home.name('Home');
    book.addSheet(1);
    const target = book.getSheet(1);
    target.setValue(0, 0, 7);
    for (const name of [...QUOTED, ...PLAIN]) {
      target.name(name);
      expect(target.name(), name).toBe(name); // the trial accepted every name in the table
      home.setFormula(0, 0, `='${name.replace(/'/g, "''")}'!A1`);
      const rendered = home.getFormula(0, 0);
      const quoted = QUOTED.includes(name);
      expect(rendered, name).toBe(quoted ? `'${name.replace(/'/g, "''")}'!A1` : `${name}!A1`);
      expect(home.getValue(0, 0), name).toBe(7);
      // Writing the UNQUOTED form must produce the same canonical text (the trial's parser accepts
      // every name in this table in one of the two spellings; measured on the trial through
      // `.probe/t157/k4g-parse-hypothesis.mjs` - only the names with a space or a dash are accepted
      // in the quoted spelling alone).
      if (/^[A-Za-z_][A-Za-z0-9_.]*$/.test(name)) {
        home.setFormula(0, 0, `=${name}!A1`);
        expect(home.getFormula(0, 0), name).toBe(rendered);
      }
      home.setFormula(0, 0, null);
    }
  });
});
