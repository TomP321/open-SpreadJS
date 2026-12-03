# Changelog — traccia designer

## [Unreleased]

### Changed

- **BREAKING (STD-04):** i pacchetti `@opensheets/spread-sheets-designer`,
  `@opensheets/spread-sheets-designer-react` e `@opensheets/spread-sheets-react` richiedono
  React/ReactDOM >=18.3.1, Ant Design ^6.7.2 e dayjs ^1.11.23 come peer. In ESM/CJS
  il Designer non incorpora più React/ReactDOM; tutti e tre i pacchetti condividono
  le dipendenze UI del consumer (anche per gli import dai subpath).
  Migrazione (esempio Designer standalone via npm):

  Prima:
  ```sh
  npm install @opensheets/spread-sheets-designer
  ```

  Dopo:
  ```sh
  npm install @opensheets/spread-sheets-designer react react-dom antd dayjs
  ```

  Le firme API, i named export e i percorsi degli artefatti restano invariati.
  Per il bundle Designer script-tag standalone e i wrapper script-tag il caricamento
  degli script resta quello documentato, senza nuovi globali obbligatori.
