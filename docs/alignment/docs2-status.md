# Righe per docs/STATUS.md — docs2

- **Barcode — riferimenti a cella singola (parziale, difetto del core preesistente):** dopo il caricamento dell'add-in, con A1 = `Inventory-42`, `=BC_QRCODE(A1)` dovrebbe memorizzare un record con `value.text: 'Inventory-42'`; invece restituisce `{ name: 'BC_QRCODE', typeName: 'SparklineExValue', value: { text: '', type: 'QRCode', isBarcode: true } }`. Con A2 = `4006381333931`, `=BC_EAN13(A2)` dovrebbe codificare quel valore; invece restituisce `#VALUE!`. Gli argomenti letterali sono verificati per tutte le 11 formule in `packages/spread-sheets-barcode/test/public-entry.test.ts`. Per riprodurre il difetto, dopo il build del core e dell'add-in, eseguire dal root:

  ```sh
  (cd packages/spread-sheets-barcode && node --input-type=module -e 'import * as GC from "@mescius/spread-sheets"; import "@opensheets/spread-sheets-barcode"; const wb = new GC.Spread.Sheets.Workbook(); try { const sheet = wb.getActiveSheet(); sheet.setValue(0,0,"Inventory-42"); sheet.setFormula(0,1,"=BC_QRCODE(A1)"); console.log(sheet.getValue(0,1)); sheet.setValue(1,0,"4006381333931"); sheet.setFormula(1,1,"=BC_EAN13(A2)"); console.log(sheet.getText(1,1)); } finally { wb.destroy(); }')
  ```

  Riproduzione eseguita nella traccia docs2; il supervisore ha separato il fix dall'allineamento (risposta del 2026-12-04 14:25). README con Known limitations e esempi di letterali funzionanti. Nessun test cristallizza il difetto. Riportare il limite anche nella futura skill AGT-02.
