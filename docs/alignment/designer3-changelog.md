# [Unreleased]

## Changed

- **BREAKING (contratto visivo, STD-04/B5)**: Selection Pane, Threaded Comments e controlli condivisi del dock usano Ant Design (Button, Input, Card, Avatar, Popover, Checkbox), con nomi accessibili e selezione nativa. Prima: elementi custom individuati con selettori come `.gc-tab-selection-pane-show .gc-image-button` e `.gc-threaded-comment-panel-filter-checkbox-checked`. Dopo: individuare il pulsante per ruolo/nome `Show All` e la checkbox per etichetta `Active Only` e stato `checked`; il popup è nel portale Ant Design. Le API Designer, gli id comando, le azioni workbook e l'uso programmatico precedente restano invariati. Migrazione: aggiornare eventuali automazioni o CSS legati alla struttura privata, non cambiare le chiamate Designer.
