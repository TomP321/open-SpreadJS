# [Unreleased]

## Changed

- **Aspetto (tranche GUI 1)**: il Designer applica un tema Ant Design di default proprio (font a 12 px, schede a 14 px, controlli e raggi del riferimento) quando il consumer non ne fornisce uno; il tema del consumer (`ConfigProvider` del wrapper React o `setConfigProviderTheme`) prevale su ogni token. Ribbon (riga schede e scheda Home), barra formula, barra di stato e controllo di zoom ripropongono posizioni, dimensioni, font e colori del riferimento; caret e glifi sono disegnati in CSS. Dopo: `DesignerApp` è avvolto da due provider annidati. Migrazione: chi dipendeva dai valori Ant Design nudi nel Designer (font 14 px, controlli da 32 px) li imposti nel proprio tema; per ricolorare la barra di stato usare le variabili CSS `--designer-statusbar-bg` e `--designer-statusbar-fg` sul contenitore.
