# Registro test — docs3

## STD-11, tranche 01

Nuovo `packages/spread-sheets-designer/test/public-dialogs.test.ts` (5 casi):

- registrazione e lookup con copia indipendente; template sconosciuto e lookup di un template built-in;
- apertura editor, modifica binding, validazione che blocca la chiusura, submit e scrittura sul workbook, draft originale invariato;
- errore per nome sconosciuto e annullamento distinto dalla conferma;
- message box: severità, disposizione dei pulsanti, No come risposta e Cancel come errore;
- contratto strutturale del tipo ITemplateConfig verificato dal typecheck.

Nessun test preesistente modificato/eliminato, nessuna soglia cambiata. I nuovi casi importano dal barrel e usano la stessa fixture canvas già condivisa dai test Designer.

## STD-11, tranche 02

Nuovo `packages/spread-sheets-designer/test/public-lifecycle.test.ts` (4 casi):

- identità dei namespace GC/Spread/Data/Pivot, registrazione esplicita e predefinita del namespace Designer con classe ed eventi;
- lookup per id/elemento, solo istanza attiva, host inesistente e distruzione;
- conservazione del workbook passato al costruttore e dati d'istanza;
- evento di inizializzazione senza duplicazione dei callback, caricamento reale JSON con eventi FileLoading/FileLoaded, reset del workbook e deregistrazione del listener.

Nessun test esistente modificato/eliminato; nessuna soglia o gate cambiati.

- Primo gate suite intera: 203 file preesistenti verdi; un nuovo caso rosso (FileLoaded con TypeError anziché payload di successo). Verifica ambiente: `typeof window.File.prototype.text === 'undefined'` in jsdom 26. Adattato esclusivamente il nuovo file di test con fallback `FileReader` per leggere i byte reali dello stesso File, come in task108-backstage-file.test.ts (B9). Nessuna asserzione cambiata: caricamento, payload privo di errori e valore ripristinato restano obbligatori. Retry mirato 4/4 verde; suite completa ripetuta.

## STD-11, tranche 03

Nuovo `packages/spread-sheets-designer/test/public-config.test.ts` (4 casi):

- configurazione custom dal barrel con schema tipizzato (ribbon, gruppi, comandi, scorciatoia, pannello), esecuzione sul workbook e stato del comando, mantenimento dei default e sostituzione dell'override con la barra compatta;
- lista annidata di un comando e copia indipendente della configurazione;
- mapping numerico FileType e identità dell'enum nel namespace;
- verifica strutturale dei tipi descrittivi IColorGroup, IconType, RuleType e IRegistry via expectTypeOf e typecheck.

Nessun test preesistente modificato, cancellato o saltato; nessuna soglia cambiata.

## STD-11, tranche 04

Nuovo `packages/spread-sheets-designer/test/public-resources-types.test.ts` (2 casi):

- catalogo inglese dal barrel, fusione ricorsiva delle risorse, sostituzione di array e conservazione delle chiavi omesse senza mutare il catalogo inglese;
- verifica strutturale via expectTypeOf e typecheck: compatibilità del tema pubblico con ThemeConfig, firme di tema storico, corrispondenza ITheme/ThemeTokens, props del provider e tipo ristretto dei controlli e della revisione.

I test già presenti `designer-provider.test.ts` e `designer-config-provider-theme.test.ts` coprono montaggio, scope, sottoscrizioni, precedenza dei temi e override storici. Nessun test esistente modificato, cancellato o saltato; nessuna soglia cambiata.

## STD-11, tranche 05

Nuovo `packages/spread-sheets-designer-resources-en/test/public-resources.test.ts` (1 caso):

- imposta un'etichetta diversa da quella inglese prima del primo import dinamico del barrel; verifica il ripristino della chiave condivisa, il mantenimento di una risorsa custom e l'identità del catalogo con `englishResources`. Esercita anche la lettura di `resources.ribbon.home.bold` mostrata nel README.

I due casi già presenti in `resources.test.ts` restano intatti (etichette e registrazione). Nessun test esistente modificato, cancellato o saltato; nessun gate o soglia cambiati.

## STD-11, tranche 06

Nuovo `packages/spread-sheets-designer-resources-it/test/public-resources.test.ts` (1 caso):

- imposta un'etichetta inglese e una risorsa custom prima del primo import dinamico del barrel; verifica identità dei due named export, le etichette italiane mostrate nel README e la fusione nel catalogo condiviso senza perdita della risorsa custom.

I 125 casi dei tre file preesistenti restano intatti, inclusi i controlli di chiavi, traduzioni e segnaposto. Nessun test esistente modificato, cancellato o saltato; nessun gate o soglia cambiati.
