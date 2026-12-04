# Registro test — docs3

## STD-11, tranche 01

Nuovo `packages/spread-sheets-designer/test/public-dialogs.test.ts` (5 casi):
- registrazione e lookup con copia indipendente; template sconosciuto e lookup di un template built-in;
- apertura editor, modifica binding, validazione che blocca la chiusura, submit e scrittura sul workbook, draft originale invariato;
- errore per nome sconosciuto e annullamento distinto dalla conferma;
- message box: severità, disposizione dei pulsanti, No come risposta e Cancel come errore;
- contratto strutturale del tipo ITemplateConfig verificato dal typecheck.

Nessun test preesistente modificato/eliminato, nessuna soglia cambiata. I nuovi casi importano dal barrel e usano la stessa fixture canvas già condivisa dai test Designer.
